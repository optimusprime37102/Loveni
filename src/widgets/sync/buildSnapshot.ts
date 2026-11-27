import { getMood } from '@/src/constants/moods';
import { daysTogether, nextAnniversary, parseDateOnly } from '@/src/utils/dates';
import { prepareWidgetAssets } from '@/src/widgets/prepareWidgetAssets';
import type { WidgetSnapshotBundle, WidgetSyncInput } from '@/src/widgets/sync/types';
import { addDays, format, startOfDay } from 'date-fns';
import { Platform } from 'react-native';

function isToday(timestamp?: number | null) {
  if (!timestamp) return false;
  const date = new Date(timestamp);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

function firstInitial(name?: string | null) {
  const trimmed = (name || '').trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}

function firstName(name?: string | null) {
  const trimmed = (name || '').trim();
  if (!trimmed) return 'Partner';
  return trimmed.split(/\s+/)[0];
}

function withHeart(text: string) {
  return /[♡♥]$/.test(text) ? text : `${text} ♡`;
}

/** Stable fingerprint of widget-visible fields (excludes local asset URIs). */
export function fingerprintSyncInput(input: WidgetSyncInput): string {
  const days = daysTogether(input.startDate);
  const anniversary = nextAnniversary(input.startDate);
  const partnerToday = input.connected && isToday(input.partner?.moodUpdatedAt);
  return [
    input.me.uid,
    input.me.displayName,
    input.partner?.uid ?? '',
    input.partner?.displayName ?? '',
    input.startDate ?? '',
    String(days ?? 0),
    anniversary ? format(anniversary.date, 'yyyy-MM-dd') : '',
    partnerToday ? input.partner?.currentMood ?? '' : '',
    partnerToday ? input.partner?.moodMessage ?? '' : '',
    String(partnerToday ? input.partner?.moodUpdatedAt ?? 0 : 0),
    input.note?.id ?? '',
    input.note?.text ?? '',
    input.connected ? '1' : '0',
  ].join('|');
}

export async function buildWidgetSnapshot(
  input: WidgetSyncInput
): Promise<WidgetSnapshotBundle> {
  const assets = await prepareWidgetAssets();
  const days = daysTogether(input.startDate);
  const anniversary = nextAnniversary(input.startDate);
  const start = parseDateOnly(input.startDate);
  const anniversaryDate = anniversary
    ? format(anniversary.date, 'MMM d, yyyy')
    : start
      ? format(start, 'MMM d, yyyy')
      : 'Set date';

  const partnerName = firstName(input.partner?.displayName);
  const partnerToday = input.connected && isToday(input.partner?.moodUpdatedAt);
  const partnerMood = partnerToday ? getMood(input.partner?.currentMood) : null;
  const moodMessage = input.partner?.moodMessage?.trim();
  const noteText = input.note?.text?.trim();

  return {
    fingerprint: fingerprintSyncInput(input),
    syncedAt: Date.now(),
    startDate: input.startDate,
    days: {
      title: 'Days Together',
      meInitial: firstInitial(input.me.displayName),
      partnerInitial: firstInitial(input.partner?.displayName || 'P'),
      daysCount: String(days ?? 0),
      anniversaryLabel: 'Anniversary',
      anniversaryDate,
      cardBgUri: assets.cardGradientUri,
      iconUri: assets.calendarHeartIconUri,
      heartIconUri: assets.heartIconUri,
    },
    mood: {
      title: `${partnerName}'s Mood`,
      moodLabel: partnerMood?.label ?? (input.connected ? 'Waiting' : 'Soon'),
      caption: moodMessage
        ? withHeart(moodMessage)
        : partnerMood
          ? 'No note yet'
          : input.connected
            ? 'Waiting for their mood ♡'
            : 'Connect to see moods ♡',
      emoji: partnerMood?.emoji ?? '💕',
      cardBgUri: assets.cardGradientUri,
    },
    note: {
      title: "Today's Note",
      line: noteText
        ? withHeart(noteText)
        : input.connected
          ? "Can't wait to see you ♡"
          : 'Connect to share notes ♡',
      cardBgUri: assets.cardGradientUri,
    },
  };
}

/** Recompute days/anniversary from cached startDate (local, no network). */
export function refreshLocalDaysOnBundle(
  bundle: WidgetSnapshotBundle
): WidgetSnapshotBundle {
  const days = daysTogether(bundle.startDate);
  const anniversary = nextAnniversary(bundle.startDate);
  const start = parseDateOnly(bundle.startDate);
  const anniversaryDate = anniversary
    ? format(anniversary.date, 'MMM d, yyyy')
    : start
      ? format(start, 'MMM d, yyyy')
      : 'Set date';

  const nextDaysCount = String(days ?? 0);
  if (
    bundle.days.daysCount === nextDaysCount &&
    bundle.days.anniversaryDate === anniversaryDate
  ) {
    return bundle;
  }

  return {
    ...bundle,
    fingerprint: `${bundle.fingerprint}|days:${nextDaysCount}|anni:${anniversaryDate}`,
    syncedAt: Date.now(),
    days: {
      ...bundle.days,
      daysCount: nextDaysCount,
      anniversaryDate,
    },
  };
}

export function tomorrowDaysCount(startDate: string | null): string | null {
  const today = daysTogether(startDate);
  if (today == null) return null;
  // At local midnight the calendar day advances by 1.
  return String(today + 1);
}

export function midnightDate(): Date {
  return startOfDay(addDays(new Date(), 1));
}

export function isNativeWidgetPlatform() {
  return Platform.OS === 'ios' || Platform.OS === 'android';
}
