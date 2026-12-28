import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, getAuth, GoogleAuthProvider, setPersistence } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// CRITICAL: Always pass firestoreDatabaseId explicitly for Enterprise DB
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
// No forced account chooser: once connected, the family stays signed in
// until they tap the explicit sign-out button.

/**
 * Lifetime login: browserLocalPersistence keeps the session in localStorage
 * across reloads, app close and PWA relaunch. This MUST resolve before any
 * sign-in call. Nothing in the app signs out automatically.
 */
export const authPersistenceReady: Promise<void> = setPersistence(
  auth,
  browserLocalPersistence
).catch((err) => {
  console.error('Could not set auth persistence', err);
});

/** True when popups are unreliable: iOS Safari / installed PWA / touch phones. */
export function shouldUseRedirectSignIn(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;
  const coarseTouch = window.matchMedia?.('(pointer: coarse)').matches;
  return isIOS || standalone || coarseTouch;
}

/** Sinhala + English auth error with the exact fix step. */
export function describeAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  const message = error instanceof Error ? error.message : String(error);
  switch (code) {
    case 'auth/unauthorized-domain':
      return (
        'මේ domain එක Firebase එකේ authorize කරලා නැහැ. Firebase Console → Authentication → Settings → ' +
        'Authorized domains → sihnalahiru.github.io add කරන්න. (Domain not authorized in Firebase Console.)'
      );
    case 'auth/popup-blocked':
      return 'Popup එක block වුණා. Browser එකේ popups allow කරන්න, නැත්නම් Home Screen app එකෙන් sign in වෙන්න. (Popup blocked.)';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign in එක නවත්වලා. ආයෙත් උත්සාහ කරන්න. (Sign-in cancelled.)';
    case 'auth/network-request-failed':
      return 'Internet connection එක බලලා ආයෙත් උත්සාහ කරන්න. (Network error.)';
    case 'auth/operation-not-allowed':
      return (
        'Google sign-in enable කරලා නැහැ. Firebase Console → Authentication → Sign-in method → Google enable කරන්න. ' +
        '(Google provider not enabled.)'
      );
    case 'auth/operation-not-supported-in-this-environment':
      return 'මේ browser එකේ popup sign-in වැඩ නැහැ. Redirect එකෙන් උත්සාහ කරනවා. (Popup unsupported here.)';
    default:
      return `Sign in වෙන්න බැරි වුණා. (${code || message})`;
  }
}

export function describeFirestoreError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  if (code === 'permission-denied' || String(error).includes('permission-denied')) {
    return (
      'Firestore rules නිසා sync එක නවතිලා. Firebase Console → Firestore → Rules වලට repo එකේ ' +
      'firestore.rules publish කරන්න. (Firestore permission denied — publish firestore.rules.)'
    );
  }
  return 'Sync එකේ ප්‍රශ්නයක්. Progress එක මේ device එකේ save වෙලා තියෙනවා. (Sync problem; progress kept on device.)';
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
