import { Platform } from 'react-native';
import { createWidget, type Widget } from 'expo-widgets';
import {
  readWidgetSyncCache,
  writeWidgetSyncCache,
} from '@/src/widgets/sync/cache';
import { midnightDate, tomorrowDaysCount } from '@/src/widgets/sync/buildSnapshot';
import type { WidgetSnapshotBundle } from '@/src/widgets/sync/types';
import {
  DAYS_WIDGET_INITIAL,
  MOOD_WIDGET_INITIAL,
  NOTE_WIDGET_INITIAL,
  type DaysTogetherWidgetProps,
  type LoveNoteWidgetProps,
  type MoodTodayWidgetProps,
} from '@/src/widgets/types';

function createAppWidgetBridge<T extends object>(
  name: string,
  initialProps: T
): Widget<T> | null {
  if (Platform.OS === 'web') return null;
  try {
    return createWidget(name, '' as never, initialProps);
  } catch {
    return null;
  }
}

const daysWidget = createAppWidgetBridge('DaysTogetherWidget', DAYS_WIDGET_INITIAL);
const moodWidget = createAppWidgetBridge('MoodTodayWidget', MOOD_WIDGET_INITIAL);
const noteWidget = createAppWidgetBridge('LoveNoteWidget', NOTE_WIDGET_INITIAL);

let applying = false;

/**
 * Push a snapshot to native widgets. Skips work when fingerprint matches cache
 * unless `force` is set (e.g. after local day rollover).
 */
export async function applyWidgetSnapshot(
  bundle: WidgetSnapshotBundle,
  options?: { force?: boolean }
): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (applying) return false;

  const cached = await readWidgetSyncCache();
  if (!options?.force && cached?.fingerprint === bundle.fingerprint) {
    return false;
  }

  applying = true;
  try {
    daysWidget?.updateSnapshot(bundle.days);
    moodWidget?.updateSnapshot(bundle.mood);
    noteWidget?.updateSnapshot(bundle.note);

    if (Platform.OS === 'ios' && daysWidget) {
      const tomorrowCount = tomorrowDaysCount(bundle.startDate);
      daysWidget.updateTimeline([
        { date: new Date(), props: bundle.days },
        {
          date: midnightDate(),
          props: {
            ...bundle.days,
            daysCount: tomorrowCount ?? bundle.days.daysCount,
          } satisfies DaysTogetherWidgetProps,
        },
      ]);
    } else {
      daysWidget?.reload();
    }
    moodWidget?.reload();
    noteWidget?.reload();

    await writeWidgetSyncCache(bundle);
    return true;
  } finally {
    applying = false;
  }
}

export type { DaysTogetherWidgetProps, LoveNoteWidgetProps, MoodTodayWidgetProps };
