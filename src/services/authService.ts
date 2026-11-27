import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { getFirebaseAuth } from '@/src/lib/firebase';
import { createUserProfile, getUserProfile } from '@/src/services/userService';
import { unregisterExpoPushToken } from '@/src/services/pushTokenService';
import { clearWidgetSyncCache } from '@/src/widgets/sync/cache';
import { getAuthErrorMessage, validateEmail, validatePassword } from '@/src/utils/validation';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LOCAL_PUSH_TOKEN_KEY = 'loveni.localExpoPushToken';

export function subscribeAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(getFirebaseAuth(), callback);
}

export async function signUp(email: string, password: string, displayName?: string) {
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);
  if (emailError || passwordError) {
    throw new Error(emailError || passwordError);
  }

  try {
    const credential = await createUserWithEmailAndPassword(
      getFirebaseAuth(),
      email.trim(),
      password
    );

    if (displayName?.trim()) {
      await updateProfile(credential.user, { displayName: displayName.trim() });
    }

    const existing = await getUserProfile(credential.user.uid);
    if (!existing) {
      await createUserProfile({
        uid: credential.user.uid,
        email: email.trim(),
        displayName,
      });
    }

    return credential.user;
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code || '';
    throw new Error(getAuthErrorMessage(code));
  }
}

export async function signIn(email: string, password: string) {
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);
  if (emailError || passwordError) {
    throw new Error(emailError || passwordError);
  }

  try {
    const credential = await signInWithEmailAndPassword(
      getFirebaseAuth(),
      email.trim(),
      password
    );
    return credential.user;
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code || '';
    throw new Error(getAuthErrorMessage(code));
  }
}

export async function rememberLocalPushToken(token: string | null): Promise<void> {
  try {
    if (!token) {
      await AsyncStorage.removeItem(LOCAL_PUSH_TOKEN_KEY);
      return;
    }
    await AsyncStorage.setItem(LOCAL_PUSH_TOKEN_KEY, token);
  } catch {
    // Best-effort.
  }
}

export async function logOut() {
  const auth = getFirebaseAuth();
  const uid = auth.currentUser?.uid;
  let token: string | null = null;
  try {
    token = await AsyncStorage.getItem(LOCAL_PUSH_TOKEN_KEY);
  } catch {
    token = null;
  }

  // Remove this install's wake token while still authenticated (Spark rules require self).
  if (uid && token) {
    await unregisterExpoPushToken(uid, token);
  }
  await rememberLocalPushToken(null);
  await clearWidgetSyncCache();
  await signOut(auth);
}
