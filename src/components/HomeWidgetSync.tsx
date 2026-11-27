import { useSyncHomeWidgets } from '@/src/hooks/useSyncHomeWidgets';

/** Invisible host that pushes live couple data into home-screen widgets. */
export function HomeWidgetSync() {
  useSyncHomeWidgets(true);
  return null;
}
