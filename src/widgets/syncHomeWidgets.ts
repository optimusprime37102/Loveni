import { syncWidgets } from '@/src/widgets/sync/syncEngine';
import type { WidgetSyncInput } from '@/src/widgets/sync/types';

/** @deprecated Prefer syncWidgets — kept for existing call sites. */
export type SyncInput = WidgetSyncInput;

/** Apply live couple data to home-screen widgets (deduped / cached). */
export async function syncHomeWidgets(input: WidgetSyncInput): Promise<void> {
  await syncWidgets(input);
}
