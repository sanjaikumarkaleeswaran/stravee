import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { auth } from './config';

const googleProvider = new GoogleAuthProvider();

// ──────────────────────────────────────
// Email / Password
// ──────────────────────────────────────

export async function signUpWithEmail(email: string, password: string, displayName: string) {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(result.user, { displayName });
  return result.user;
}

export async function signInWithEmail(email: string, password: string) {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

// ──────────────────────────────────────
// Google OAuth
// ──────────────────────────────────────

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

// ──────────────────────────────────────
// Sign Out
// ──────────────────────────────────────

export async function signOut() {
  await firebaseSignOut(auth);
}

// ──────────────────────────────────────
// Password Reset
// ──────────────────────────────────────

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email);
}

// ──────────────────────────────────────
// Auth State Listener
// ──────────────────────────────────────

export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export type { User };
