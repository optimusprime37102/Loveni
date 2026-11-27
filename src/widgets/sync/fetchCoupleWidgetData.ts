import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '@/src/lib/firebase';
import { LoveNote, UserProfile } from '@/src/types/models';
import { getUserProfile } from '@/src/services/userService';
import type { WidgetSyncInput } from '@/src/widgets/sync/types';

function mapNote(id: string, data: Record<string, unknown>): LoveNote {
  return {
    id,
    coupleId: String(data.coupleId ?? ''),
    fromUid: String(data.fromUid ?? ''),
    toUid: String(data.toUid ?? ''),
    text: String(data.text ?? ''),
    createdAt: typeof data.createdAt === 'number' ? data.createdAt : Date.now(),
    deleted: Boolean(data.deleted),
  };
}

/**
 * Securely load the signed-in user's couple widget data from Firestore.
 * Uses persisted Firebase Auth — works in background tasks when the user
 * was previously signed in.
 */
export async function fetchCoupleWidgetData(): Promise<WidgetSyncInput | null> {
  const uid = getFirebaseAuth().currentUser?.uid;
  if (!uid) return null;

  const me = await getUserProfile(uid);
  if (!me) return null;

  if (!me.coupleId || !me.partnerId) {
    return {
      me,
      partner: null,
      startDate: null,
      note: null,
      connected: false,
    };
  }

  const [partner, coupleSnap, notesSnap] = await Promise.all([
    getUserProfile(me.partnerId),
    getDoc(doc(getDb(), 'couples', me.coupleId)),
    getDocs(
      query(
        collection(getDb(), 'notes'),
        where('coupleId', '==', me.coupleId),
        where('deleted', '==', false),
        orderBy('createdAt', 'desc'),
        limit(1)
      )
    ),
  ]);

  const coupleData = coupleSnap.data() as Record<string, unknown> | undefined;
  const noteDoc = notesSnap.docs[0];
  const note = noteDoc
    ? mapNote(noteDoc.id, noteDoc.data() as Record<string, unknown>)
    : null;

  return {
    me,
    partner,
    startDate: (coupleData?.startDate as string | null) ?? null,
    note,
    connected: Boolean(partner),
  };
}

export type { UserProfile };
