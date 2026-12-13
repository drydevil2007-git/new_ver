import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  browserLocalPersistence,
  setPersistence,
  onAuthStateChanged,
  signOut,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Use custom domain authDomain only when hosted on danshyar.ir (where /__/auth/* is proxied by Firebase Hosting)
const customAuthDomain =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'danshyar.ir' || window.location.hostname === 'www.danshyar.ir')
    ? window.location.hostname
    : firebaseConfig.authDomain;

const app =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        ...firebaseConfig,
        authDomain: customAuthDomain,
      });

export const auth = getAuth(app);

// Ensure persistent login across browser reloads
if (typeof window !== 'undefined') {
  setPersistence(auth, browserLocalPersistence).catch(() => {
    // Fallback to default persistence if storage is restricted
  });
}

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/userinfo.email');
provider.addScope('https://www.googleapis.com/auth/userinfo.profile');
provider.setCustomParameters({ prompt: 'select_account' });

// Store OAuth access token strictly in memory (never localStorage/sessionStorage)
let cachedAccessToken: string | null = null;

onAuthStateChanged(auth, (user: User | null) => {
  if (!user) {
    cachedAccessToken = null;
  }
});

export interface GoogleAuthResult {
  uid: string;
  name: string;
  email: string;
  photoURL: string | null;
}

function mapFirebaseUser(user: User): GoogleAuthResult {
  const email = (user.email || '').trim().toLowerCase();
  if (!email) {
    throw new Error('حساب گوگل فاقد آدرس ایمیل معتبر است.');
  }
  return {
    uid: user.uid,
    name: user.displayName || email.split('@')[0],
    email,
    photoURL: user.photoURL,
  };
}

/**
 * Signs in with Google via popup, automatically falling back to redirect
 * when popups are blocked or unsupported (mobile / in-app browsers).
 */
export async function signInWithGoogleAccount(): Promise<GoogleAuthResult | null> {
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      cachedAccessToken = credential.accessToken;
    }
    return mapFirebaseUser(result.user);
  } catch (err: any) {
    const code = String(err?.code || '');
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      // Fall back seamlessly to full-page redirect flow
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

/**
 * Call once on application boot to complete any pending Google redirect sign-in.
 */
export async function completeGoogleRedirectSignIn(): Promise<GoogleAuthResult | null> {
  try {
    const result = await getRedirectResult(auth);
    if (!result?.user) return null;
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      cachedAccessToken = credential.accessToken;
    }
    return mapFirebaseUser(result.user);
  } catch {
    return null;
  }
}

export function getGoogleAccessToken(): string | null {
  return cachedAccessToken;
}

export async function signOutGoogle(): Promise<void> {
  cachedAccessToken = null;
  try {
    await signOut(auth);
  } catch {
    // Ignore if user wasn't signed in via Firebase
  }
}

export async function signInWithEmailAccount(
  email: string,
  password: string
): Promise<GoogleAuthResult & { isAdmin: boolean }> {
  const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  const tokenRes = await cred.user.getIdTokenResult();
  return {
    ...mapFirebaseUser(cred.user),
    isAdmin: tokenRes?.claims?.admin === true,
  };
}

export async function registerWithEmailAccount(
  name: string,
  email: string,
  password: string
): Promise<GoogleAuthResult> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  if (name.trim()) {
    await updateProfile(cred.user, { displayName: name.trim() }).catch(() => {});
  }
  return {
    ...mapFirebaseUser(cred.user),
    name: name.trim() || cred.user.email?.split('@')[0] || 'Student',
  };
}
