import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { useAuth } from '@/src/contexts/AuthContext';
import { rememberLocalPushToken } from '@/src/services/authService';
import {
  registerExpoPushToken,
  unregisterExpoPushToken,
} from '@/src/services/pushTokenService';

/** Registers / refreshes the Expo push token used for killed-app widget sync. */
export function PushTokenRegistrar() {
  const { user, profile } = useAuth();
  const tokenRef = useRef<string | null>(null);
  const uidRef = useRef<string | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    // User signed out — drop this install's token from the previous uid (fallback).
    if (!user?.uid) {
      const prevUid = uidRef.current;
      const prevToken = tokenRef.current;
      uidRef.current = null;
      tokenRef.current = null;
      if (prevUid && prevToken) {
        void unregisterExpoPushToken(prevUid, prevToken);
        void rememberLocalPushToken(null);
      }
      return;
    }

    if (!profile) return;
    uidRef.current = user.uid;

    let cancelled = false;

    const run = async () => {
      try {
        const token = await registerExpoPushToken(user.uid);
        if (cancelled) return;
        tokenRef.current = token;
        await rememberLocalPushToken(token);
      } catch (error) {
        console.warn('Could not register push token for widgets', error);
      }
    };

    void run();

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void run();
    });

    return () => {
      cancelled = true;
      sub.remove();
    };
  }, [user?.uid, profile?.uid]);

  return null;
}
