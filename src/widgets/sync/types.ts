import { LoveNote, UserProfile } from '@/src/types/models';
import type {
  DaysTogetherWidgetProps,
  LoveNoteWidgetProps,
  MoodTodayWidgetProps,
} from '@/src/widgets/types';

export const WIDGET_SYNC_PUSH_TYPE = 'loveni_widget_sync';
export const WIDGET_PUSH_TASK = 'LOVENI_WIDGET_PUSH_TASK';
export const WIDGET_PERIODIC_TASK = 'LOVENI_WIDGET_PERIODIC_TASK';

export type WidgetSyncReason = 'mood' | 'note' | 'days' | 'full';

/** Wake-only push payload — never trust content; recipient fetches Firestore. */
export type WidgetWakePushData = {
  type: typeof WIDGET_SYNC_PUSH_TYPE;
  reason: WidgetSyncReason;
  sentAt: string;
  coupleId?: string;
};

export type WidgetSyncInput = {
  me: UserProfile;
  partner: UserProfile | null;
  startDate: string | null;
  note: LoveNote | null;
  connected: boolean;
};

export type WidgetSnapshotBundle = {
  fingerprint: string;
  syncedAt: number;
  startDate: string | null;
  days: DaysTogetherWidgetProps;
  mood: MoodTodayWidgetProps;
  note: LoveNoteWidgetProps;
};
