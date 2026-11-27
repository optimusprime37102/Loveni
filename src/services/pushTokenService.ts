import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { deleteField, deleteDoc, doc, setDoc, updateDoc } from 'firebase/firestore';
import { Platform } from 'react-native';
import { getDb } from '@/src/lib/firebase';

function projectId(): string | undefined {
  return (
    Constants.easConfig?.projectId ??
    (Constants.expoConfig?.extra?.eas as { projectId?: string } | undefined)?.projectId
  );
}

export function sanitizeTokenKey(token: string): string {
  return token.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function pushTokenRef(uid: string, token: string) {
  return doc(getDb(), 'users', uid, 'pushTokens', sanitizeTokenKey(token));
}

/**
 * Register / refresh this install's Expo push token for silent widget wakes.
 * Stored in users/{uid}/pushTokens/{key} (partner-readable via security rules).
 */
export async function registerExpoPushToken(uid: string): Promise<string | null> {
  // iOS Simulator cannot receive pushes. Android emulators with Google Play can.
  if (Platform.OS === 'web') return null;
  if (Platform.OS === 'ios' && !Device.isDevice) return null;

  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (existing !== 'granted') {
    const asked = await Notifications.requestPermissionsAsync();
    status = asked.status;
  }
  if (status !== 'granted') {
    console.warn('Push permission not granted; widget wake token skipped');
    return null;
  }

  // Channel exists for any future user-visible alerts; silent wakes omit channelId.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('widget-sync', {
      name: 'Widget updates',
      importance: Notifications.AndroidImportance.MIN,
      bypassDnd: false,
      showBadge: false,
      enableVibrate: false,
      enableLights: false,
      sound: undefined,
    });
  }

  const easProjectId = projectId();
  if (!easProjectId) {
    console.warn('Missing EAS projectId; cannot register Expo push token');
    return null;
  }

  let token: string | null = null;
  try {
    const tokenResponse = await Notifications.getExpoPushTokenAsync({
      projectId: easProjectId,
    });
    token = tokenResponse.data || null;
  } catch (error) {
    console.warn(
      'Expo push token failed (use a Google Play emulator or physical device)',
      error
    );
    return null;
  }
  if (!token) return null;

  const now = Date.now();
  await setDoc(
    pushTokenRef(uid, token),
    {
      token,
      platform: Platform.OS,
      updatedAt: now,
    },
    { merge: true }
  );

  // Clear legacy map entry if present (best-effort).
  try {
    await updateDoc(doc(getDb(), 'users', uid), {
      [`expoPushTokens.${sanitizeTokenKey(token)}`]: deleteField(),
      updatedAt: now,
    });
  } catch {
    // Ignore — field may not exist / rules may block unrelated fields.
  }

  return token;
}

export async function unregisterExpoPushToken(uid: string, token: string | null): Promise<void> {
  if (!token) return;
  try {
    await deleteDoc(pushTokenRef(uid, token));
  } catch {
    // Best-effort on logout.
  }
  try {
    await updateDoc(doc(getDb(), 'users', uid), {
      [`expoPushTokens.${sanitizeTokenKey(token)}`]: deleteField(),
      updatedAt: Date.now(),
    });
  } catch {
    // Legacy cleanup only.
  }
}

/** Remove dead Expo tokens after DeviceNotRegistered receipts. */
export async function pruneInvalidExpoPushTokens(
  uid: string,
  tokens: string[]
): Promise<void> {
  const unique = [...new Set(tokens.filter(Boolean))];
  await Promise.all(unique.map((token) => unregisterExpoPushToken(uid, token)));
}

export function readExpoPushTokensFromUserData(
  data: Record<string, unknown> | undefined
): string[] {
  const map = data?.expoPushTokens;
  if (!map || typeof map !== 'object') return [];
  const tokens: string[] = [];
  for (const value of Object.values(map as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue;
    const token = (value as { token?: unknown }).token;
    if (typeof token === 'string' && token.startsWith('ExponentPushToken')) {
      tokens.push(token);
    }
  }
  return [...new Set(tokens)];
}
