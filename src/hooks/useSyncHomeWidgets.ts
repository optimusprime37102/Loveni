import { useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useAuth } from '@/src/contexts/AuthContext';
import { useCouple } from '@/src/contexts/CoupleContext';
import { subscribeLoveNotes } from '@/src/services/notesService';
import { LoveNote } from '@/src/types/models';
import { registerWidgetBackgroundTasks } from '@/src/widgets/tasks/registerBackgroundTasks';
import { syncWidgets, syncWidgetsLocalDaysOnly } from '@/src/widgets/sync/syncEngine';
import { WIDGET_SYNC_PUSH_TYPE } from '@/src/widgets/sync/types';

/**
 * Foreground/realtime widget sync + registers battery-efficient background workers.
 * Mount once at app root (inside Auth + Couple providers).
 */
export function useSyncHomeWidgets(enabled = true) {
  const { profile } = useAuth();
  const { couple, partner, loading: coupleLoading, isConnected } = useCouple();
  const [latestNote, setLatestNote] = useState<LoveNote | null>(null);
  const [notesReady, setNotesReady] = useState(!profile?.coupleId);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    void registerWidgetBackgroundTasks();
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !profile?.coupleId) {
      setLatestNote(null);
      setNotesReady(true);
      return;
    }

    setNotesReady(false);
    const unsub = subscribeLoveNotes(
      profile.coupleId,
      (notes) => {
        setLatestNote(notes[0] || null);
        setNotesReady(true);
      },
      () => setNotesReady(true),
      1
    );
    return unsub;
  }, [enabled, profile?.coupleId]);

  useEffect(() => {
    if (!enabled || !profile || Platform.OS === 'web') return;
    if (profile.coupleId && (coupleLoading || !notesReady)) return;

    void syncWidgets({
      me: profile,
      partner,
      startDate: couple?.startDate ?? null,
      note: latestNote,
      connected: isConnected,
    });
  }, [
    enabled,
    profile,
    partner,
    couple?.startDate,
    latestNote,
    isConnected,
    coupleLoading,
    notesReady,
    profile?.displayName,
    partner?.currentMood,
    partner?.moodUpdatedAt,
    partner?.moodMessage,
    partner?.displayName,
    latestNote?.id,
    latestNote?.text,
  ]);

  useEffect(() => {
    if (!enabled || !profile || Platform.OS === 'web') return;

    const onChange = (next: AppStateStatus) => {
      const prev = appState.current ?? 'active';
      appState.current = next;

      if (prev.match(/inactive|background/) && next === 'active') {
        // Always refresh when returning to foreground (covers missed silent pushes).
        void syncWidgets().then((ok) => {
          if (!ok) void syncWidgetsLocalDaysOnly();
        });
        return;
      }

      if (prev === 'active' && next.match(/inactive|background/)) {
        if (profile.coupleId && (coupleLoading || !notesReady)) return;
        void syncWidgets({
          me: profile,
          partner,
          startDate: couple?.startDate ?? null,
          note: latestNote,
          connected: isConnected,
        });
      }
    };

    const sub = AppState.addEventListener('change', onChange);
    return () => sub.remove();
  }, [
    enabled,
    profile,
    partner,
    couple?.startDate,
    latestNote,
    isConnected,
    coupleLoading,
    notesReady,
  ]);

  // Foreground silent wake (and any displayed notification with our type).
  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;

    const sub = Notifications.addNotificationReceivedListener((notification) => {
      const data = notification.request.content.data as Record<string, unknown> | undefined;
      if (data?.type !== WIDGET_SYNC_PUSH_TYPE) return;
      void syncWidgets().then((ok) => {
        if (!ok) void syncWidgetsLocalDaysOnly();
      });
    });

    return () => sub.remove();
  }, [enabled]);
}
