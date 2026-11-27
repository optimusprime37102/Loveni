import { Platform } from 'react-native';
import { applyWidgetSnapshot } from '@/src/widgets/sync/applySnapshot';
import {
  buildWidgetSnapshot,
  fingerprintSyncInput,
  isNativeWidgetPlatform,
  refreshLocalDaysOnBundle,
} from '@/src/widgets/sync/buildSnapshot';
import { readWidgetSyncCache } from '@/src/widgets/sync/cache';
import { fetchCoupleWidgetData } from '@/src/widgets/sync/fetchCoupleWidgetData';
import type { WidgetSyncInput } from '@/src/widgets/sync/types';

let inFlight: Promise<boolean> | null = null;
let pendingRefetch = false;
let lastAppliedFingerprint: string | null = null;

/**
 * Central widget sync entry.
 * - Foreground: pass live `input` from Firestore listeners
 * - Background / push wake / periodic: omit input → secure Firestore fetch
 */
export async function syncWidgets(input?: WidgetSyncInput): Promise<boolean> {
  if (!isNativeWidgetPlatform()) return false;

  if (inFlight) {
    // A wake arrived while syncing — queue one secure refetch when current finishes.
    if (!input) pendingRefetch = true;
    return inFlight;
  }

  inFlight = (async () => {
    let updated = false;
    try {
      do {
        pendingRefetch = false;
        const data = input && !updated ? input : await fetchCoupleWidgetData();
        // After the first pass, always prefer network so queued wakes see fresh data.
        input = undefined;

        if (!data) {
          const cached = await readWidgetSyncCache();
          if (!cached) {
            updated = false;
            continue;
          }
          const refreshed = refreshLocalDaysOnBundle(cached);
          updated = await applyWidgetSnapshot(refreshed, {
            force: refreshed.fingerprint !== cached.fingerprint,
          });
          continue;
        }

        const fingerprint = fingerprintSyncInput(data);
        if (fingerprint === lastAppliedFingerprint) {
          const cached = await readWidgetSyncCache();
          if (cached) {
            const refreshed = refreshLocalDaysOnBundle(cached);
            if (refreshed.fingerprint !== cached.fingerprint) {
              const ok = await applyWidgetSnapshot(refreshed, { force: true });
              if (ok) lastAppliedFingerprint = refreshed.fingerprint;
              updated = ok;
              continue;
            }
          }
          updated = false;
          continue;
        }

        const bundle = await buildWidgetSnapshot(data);
        const ok = await applyWidgetSnapshot(bundle);
        if (ok) lastAppliedFingerprint = bundle.fingerprint;
        updated = ok;
      } while (pendingRefetch);

      return updated;
    } catch (error) {
      console.warn('Widget sync failed', error);
      return false;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}

/** Apply cached snapshot with locally recalculated days (no network). */
export async function syncWidgetsLocalDaysOnly(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const cached = await readWidgetSyncCache();
  if (!cached) return false;
  const refreshed = refreshLocalDaysOnBundle(cached);
  return applyWidgetSnapshot(refreshed, {
    force: refreshed.fingerprint !== cached.fingerprint,
  });
}
