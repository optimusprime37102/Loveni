import {
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  Unsubscribe,
} from 'firebase/firestore';
import { getDb } from '@/src/lib/firebase';
import { notifyPartnerWidgets } from '@/src/services/notifyWidgetSync';
import { LoveNote } from '@/src/types/models';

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

async function wakeNoteWidgets(memberIds: string[], coupleId?: string) {
  const targets = [...new Set(memberIds.filter(Boolean))];
  if (!targets.length) return;
  try {
    await notifyPartnerWidgets({
      reason: 'note',
      targetUids: targets,
      coupleId,
    });
  } catch (error) {
    console.warn('Could not notify note widgets', error);
  }
}

export function subscribeLoveNotes(
  coupleId: string,
  onData: (notes: LoveNote[]) => void,
  onError?: (error: Error) => void,
  max = 50
): Unsubscribe {
  const q = query(
    collection(getDb(), 'notes'),
    where('coupleId', '==', coupleId),
    where('deleted', '==', false),
    orderBy('createdAt', 'desc'),
    limit(max)
  );

  return onSnapshot(
    q,
    (snap) => {
      const notes = snap.docs.map((d) => mapNote(d.id, d.data() as Record<string, unknown>));
      onData(notes);
    },
    (error) => onError?.(error)
  );
}

export async function sendLoveNote(input: {
  coupleId: string;
  fromUid: string;
  toUid: string;
  text: string;
}): Promise<string> {
  const trimmed = input.text.trim();
  if (!trimmed) throw new Error('Write a little something first');
  if (trimmed.length > 500) throw new Error('Notes can be up to 500 characters');

  const ref = await addDoc(collection(getDb(), 'notes'), {
    coupleId: input.coupleId,
    fromUid: input.fromUid,
    toUid: input.toUid,
    text: trimmed,
    createdAt: Date.now(),
    deleted: false,
    createdAtServer: serverTimestamp(),
  });

  void wakeNoteWidgets([input.fromUid, input.toUid], input.coupleId);
  return ref.id;
}

export async function updateLoveNote(
  noteId: string,
  text: string,
  notify?: { fromUid: string; toUid: string; coupleId?: string }
): Promise<void> {
  const trimmed = text.trim();
  if (!trimmed) throw new Error('Write a little something first');
  if (trimmed.length > 500) throw new Error('Notes can be up to 500 characters');

  await updateDoc(doc(getDb(), 'notes', noteId), {
    text: trimmed,
    updatedAt: Date.now(),
  });

  if (notify) {
    void wakeNoteWidgets([notify.fromUid, notify.toUid], notify.coupleId);
    return;
  }

  try {
    const snap = await getDoc(doc(getDb(), 'notes', noteId));
    const data = snap.data() as Record<string, unknown> | undefined;
    void wakeNoteWidgets(
      [String(data?.fromUid ?? ''), String(data?.toUid ?? '')],
      String(data?.coupleId ?? '')
    );
  } catch (error) {
    console.warn('Could not notify note widgets', error);
  }
}

export async function deleteLoveNote(noteId: string): Promise<void> {
  let fromUid = '';
  let toUid = '';
  let coupleId = '';
  try {
    const snap = await getDoc(doc(getDb(), 'notes', noteId));
    const data = snap.data() as Record<string, unknown> | undefined;
    fromUid = String(data?.fromUid ?? '');
    toUid = String(data?.toUid ?? '');
    coupleId = String(data?.coupleId ?? '');
  } catch {
    // Soft-delete still proceeds.
  }

  await updateDoc(doc(getDb(), 'notes', noteId), {
    deleted: true,
    deletedAt: Date.now(),
  });

  void wakeNoteWidgets([fromUid, toUid], coupleId);
}
