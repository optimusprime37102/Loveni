import * as BackgroundTask from 'expo-background-task';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { WIDGET_PERIODIC_TASK, WIDGET_PUSH_TASK, WIDGET_SYNC_PUSH_TYPE } from '@/src/widgets/sync/types';
import { syncWidgets, syncWidgetsLocalDaysOnly } from '@/src/widgets/sync/syncEngine';

function parseWakeBag(data: Notifications.NotificationTaskPayload): Record<string, unknown> | null {
  if (!data || typeof data !== 'object') return null;
  if ('actionIdentifier' in data) return null;

  const bag = data.data;
  if (!bag || typeof bag !== 'object') return null;

  if (typeof bag.dataString === 'string' && bag.dataString) {
    try {
      return JSON.parse(bag.dataString) as Record<string, unknown>;
    } catch {
      return bag as Record<string, unknown>;
    }
  }

  return bag as Record<string, unknown>;
}

function isWidgetWakePayload(data: Notifications.NotificationTaskPayload): boolean {
  const parsed = parseWakeBag(data);
  return parsed?.type === WIDGET_SYNC_PUSH_TYPE;
}

// Suppress banner/sound for headless widget wakes (and any other remote data).
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const data = notification.request.content.data as Record<string, unknown> | undefined;
    const isWake = data?.type === WIDGET_SYNC_PUSH_TYPE;
    return {
      shouldShowBanner: !isWake,
      shouldShowList: !isWake,
      shouldPlaySound: false,
      shouldSetBadge: false,
    };
  },
});

// Define tasks at module load so they exist when the OS wakes a killed app.
TaskManager.defineTask<Notifications.NotificationTaskPayload>(
  WIDGET_PUSH_TASK,
  async ({ data, error }) => {
    if (error) return Notifications.BackgroundNotificationTaskResult.Failed;
    try {
      if (!isWidgetWakePayload(data)) {
        return Notifications.BackgroundNotificationTaskResult.NoData;
      }
      // Wake signal only → secure Firestore fetch with persisted auth → widgets.
      const updated = await syncWidgets();
      if (!updated) {
        // Still roll local day count if network/auth briefly unavailable.
        await syncWidgetsLocalDaysOnly();
      }
      return updated
        ? Notifications.BackgroundNotificationTaskResult.NewData
        : Notifications.BackgroundNotificationTaskResult.NoData;
    } catch {
      try {
        await syncWidgetsLocalDaysOnly();
      } catch {
        // Ignore.
      }
      return Notifications.BackgroundNotificationTaskResult.Failed;
    }
  }
);

TaskManager.defineTask(WIDGET_PERIODIC_TASK, async () => {
  try {
    const updated = await syncWidgets();
    if (!updated) await syncWidgetsLocalDaysOnly();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    try {
      await syncWidgetsLocalDaysOnly();
    } catch {
      // Ignore.
    }
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

let registered = false;

/** Register push + periodic fallback workers (idempotent). */
export async function registerWidgetBackgroundTasks(): Promise<void> {
  if (Platform.OS === 'web' || registered) return;
  registered = true;

  try {
    await Notifications.registerTaskAsync(WIDGET_PUSH_TASK);
  } catch {
    // Native module may be missing until rebuild.
  }

  try {
    const status = await BackgroundTask.getStatusAsync();
    if (status === BackgroundTask.BackgroundTaskStatus.Available) {
      const already = await TaskManager.isTaskRegisteredAsync(WIDGET_PERIODIC_TASK);
      if (!already) {
        // Request the OS minimum; Android WorkManager often runs ~15–60+ min.
        await BackgroundTask.registerTaskAsync(WIDGET_PERIODIC_TASK, {
          minimumInterval: 15,
        });
      }
    }
  } catch {
    // BackgroundTask unavailable on some builds / simulators.
  }
}

// Best-effort early registration so a prior install can receive silent pushes
// even before React mounts.
if (Platform.OS !== 'web') {
  void Notifications.registerTaskAsync(WIDGET_PUSH_TASK).catch(() => undefined);
}
