import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WidgetSnapshotBundle } from '@/src/widgets/sync/types';

const CACHE_KEY = 'loveni.widgetSync.v1';

let memoryCache: WidgetSnapshotBundle | null = null;

export async function readWidgetSyncCache(): Promise<WidgetSnapshotBundle | null> {
  if (memoryCache) return memoryCache;
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    memoryCache = JSON.parse(raw) as WidgetSnapshotBundle;
    return memoryCache;
  } catch {
    return null;
  }
}

export async function writeWidgetSyncCache(bundle: WidgetSnapshotBundle): Promise<void> {
  memoryCache = bundle;
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(bundle));
  } catch {
    // Cache is best-effort.
  }
}

export function getMemoryWidgetSyncCache(): WidgetSnapshotBundle | null {
  return memoryCache;
}

export async function clearWidgetSyncCache(): Promise<void> {
  memoryCache = null;
  try {
    await AsyncStorage.removeItem(CACHE_KEY);
  } catch {
    // Best-effort.
  }
}
