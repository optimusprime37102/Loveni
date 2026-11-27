import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '@/src/lib/firebase';
import {
  pruneInvalidExpoPushTokens,
  readExpoPushTokensFromUserData,
} from '@/src/services/pushTokenService';
import {
  WIDGET_SYNC_PUSH_TYPE,
  type WidgetSyncReason,
} from '@/src/widgets/sync/types';

type ExpoPushTicket = {
  status?: string;
  id?: string;
  message?: string;
  details?: { error?: string };
};

type ExpoPushReceipt = {
  status?: string;
  message?: string;
  details?: { error?: string };
};

/** Headless / data-only wake — no title/body/channel (avoids Android presentation). */
type ExpoWakeMessage = {
  to: string;
  priority: 'high';
  contentAvailable: true;
  ttl: number;
  data: Record<string, string>;
};

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
const EXPO_RECEIPTS_URL = 'https://exp.host/--/api/v2/push/getReceipts';
const DEDUPE_MS = 2500;
const MAX_SEND_ATTEMPTS = 3;

const recentWakes = new Map<string, number>();
const inFlight = new Map<string, Promise<void>>();

function dedupeKey(reason: WidgetSyncReason, targetUids: string[]): string {
  return `${reason}:${[...targetUids].sort().join(',')}`;
}

function shouldSkipDuplicate(key: string): boolean {
  const last = recentWakes.get(key) ?? 0;
  if (Date.now() - last < DEDUPE_MS) return true;
  recentWakes.set(key, Date.now());
  return false;
}

async function loadTokensForUid(uid: string): Promise<{ tokens: string[]; ownerUid: string }> {
  const tokens = new Set<string>();

  try {
    const sub = await getDocs(collection(getDb(), 'users', uid, 'pushTokens'));
    sub.forEach((snap) => {
      const token = snap.data()?.token;
      if (typeof token === 'string' && token.startsWith('ExponentPushToken')) {
        tokens.add(token);
      }
    });
  } catch {
    // Subcollection may be empty / rules not deployed yet.
  }

  // Legacy map on the user doc (pre–Spark-only migration).
  if (tokens.size === 0) {
    try {
      const userSnap = await getDoc(doc(getDb(), 'users', uid));
      if (userSnap.exists()) {
        readExpoPushTokensFromUserData(userSnap.data() as Record<string, unknown>).forEach((t) =>
          tokens.add(t)
        );
      }
    } catch {
      // Ignore — partner profile may be temporarily unavailable.
    }
  }

  return { tokens: [...tokens], ownerUid: uid };
}

async function assertCanWakeTargets(meUid: string, targetUids: string[]): Promise<string[]> {
  const meSnap = await getDoc(doc(getDb(), 'users', meUid));
  if (!meSnap.exists()) return [];
  const me = meSnap.data() as Record<string, unknown>;
  const partnerId = (me.partnerId as string | null) ?? null;
  const coupleId = (me.coupleId as string | null) ?? null;
  if (!coupleId) return [];

  const allowed = new Set<string>([meUid]);
  if (partnerId) allowed.add(partnerId);

  return [...new Set(targetUids.filter((uid) => allowed.has(uid)))];
}

async function postExpoPush(messages: ExpoWakeMessage[]): Promise<ExpoPushTicket[]> {
  const response = await fetch(EXPO_PUSH_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Accept-Encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(messages),
  });

  if (!response.ok) {
    throw new Error(`Expo push HTTP ${response.status}`);
  }

  const json = (await response.json()) as { data?: ExpoPushTicket | ExpoPushTicket[] };
  const data = json.data;
  if (!data) return [];
  return Array.isArray(data) ? data : [data];
}

async function fetchReceipts(ticketIds: string[]): Promise<Record<string, ExpoPushReceipt>> {
  if (!ticketIds.length) return {};
  try {
    const response = await fetch(EXPO_RECEIPTS_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ids: ticketIds }),
    });
    if (!response.ok) return {};
    const json = (await response.json()) as { data?: Record<string, ExpoPushReceipt> };
    return json.data ?? {};
  } catch {
    return {};
  }
}

async function pruneFromTicketsAndReceipts(
  tokens: string[],
  tickets: ExpoPushTicket[],
  ownerByToken: Map<string, string>
): Promise<void> {
  const invalid = new Set<string>();
  const receiptIds: string[] = [];
  const ticketTokenById = new Map<string, string>();

  tickets.forEach((ticket, index) => {
    const token = tokens[index];
    if (!token) return;
    if (ticket.status === 'error') {
      const err = ticket.details?.error;
      if (err === 'DeviceNotRegistered' || err === 'InvalidCredentials') {
        invalid.add(token);
      }
      return;
    }
    if (ticket.status === 'ok' && ticket.id) {
      receiptIds.push(ticket.id);
      ticketTokenById.set(ticket.id, token);
    }
  });

  // Receipts are often ready within a second; one short poll is enough on Spark.
  if (receiptIds.length) {
    await new Promise((r) => setTimeout(r, 1200));
    const receipts = await fetchReceipts(receiptIds);
    for (const [id, receipt] of Object.entries(receipts)) {
      if (receipt.status !== 'error') continue;
      const err = receipt.details?.error;
      if (err === 'DeviceNotRegistered' || err === 'InvalidCredentials') {
        const token = ticketTokenById.get(id);
        if (token) invalid.add(token);
      }
    }
  }

  const byOwner = new Map<string, string[]>();
  for (const token of invalid) {
    const owner = ownerByToken.get(token);
    if (!owner) continue;
    const list = byOwner.get(owner) ?? [];
    list.push(token);
    byOwner.set(owner, list);
  }

  await Promise.all(
    [...byOwner.entries()].map(([ownerUid, list]) =>
      pruneInvalidExpoPushTokens(ownerUid, list).catch(() => undefined)
    )
  );
}

/**
 * Spark-only partner/self widget wake via Expo Push (no Cloud Functions / Blaze).
 * Payload is wake-only — recipients fetch Firestore with persisted auth.
 */
export async function notifyPartnerWidgets(input: {
  reason: WidgetSyncReason;
  targetUids: string[];
  coupleId?: string | null;
}): Promise<void> {
  const auth = getFirebaseAuth();
  const meUid = auth.currentUser?.uid;
  if (!meUid) return;

  const targets = await assertCanWakeTargets(meUid, input.targetUids);
  if (!targets.length) return;

  const key = dedupeKey(input.reason, targets);
  if (shouldSkipDuplicate(key)) return;

  const existing = inFlight.get(key);
  if (existing) return existing;

  const work = (async () => {
    const loaded = await Promise.all(targets.map((uid) => loadTokensForUid(uid)));
    const ownerByToken = new Map<string, string>();
    const tokens: string[] = [];
    for (const { tokens: list, ownerUid } of loaded) {
      for (const token of list) {
        if (ownerByToken.has(token)) continue;
        ownerByToken.set(token, ownerUid);
        tokens.push(token);
      }
    }
    if (!tokens.length) return;

    const data: Record<string, string> = {
      type: WIDGET_SYNC_PUSH_TYPE,
      reason: input.reason,
      sentAt: String(Date.now()),
    };
    if (input.coupleId) data.coupleId = input.coupleId;

    const messages: ExpoWakeMessage[] = tokens.map((to) => ({
      to,
      priority: 'high',
      contentAvailable: true,
      ttl: 60 * 60,
      data,
    }));

    let lastError: unknown;
    for (let attempt = 0; attempt < MAX_SEND_ATTEMPTS; attempt += 1) {
      try {
        const tickets = await postExpoPush(messages);
        void pruneFromTicketsAndReceipts(tokens, tickets, ownerByToken);
        return;
      } catch (error) {
        lastError = error;
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
    console.warn('Wake push failed after retries', lastError);
  })().finally(() => {
    inFlight.delete(key);
  });

  inFlight.set(key, work);
  return work;
}

/** Helper: wake partner (+ optional self devices) after a couple write. */
export async function wakeCoupleWidgets(input: {
  reason: WidgetSyncReason;
  myUid: string;
  partnerId?: string | null;
  coupleId?: string | null;
  includeSelf?: boolean;
}): Promise<void> {
  const targets: string[] = [];
  if (input.partnerId) targets.push(input.partnerId);
  if (input.includeSelf !== false) targets.push(input.myUid);
  if (!targets.length) return;
  await notifyPartnerWidgets({
    reason: input.reason,
    targetUids: targets,
    coupleId: input.coupleId,
  });
}
