import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore, enableMultiTabIndexedDbPersistence } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || '',
};

// Lazy singleton — only initialize when actually used on the client
let _app: FirebaseApp | null = null;
let _auth: Auth | null = null;
let _db: Firestore | null = null;
let _storage: FirebaseStorage | null = null;

function getApp(): FirebaseApp {
  if (!_app) {
    _app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  }
  return _app;
}

export function getFirebaseAuth(): Auth {
  if (!_auth) {
    const config = firebaseConfig;
    if (!config.apiKey || config.apiKey.includes('your_api_key')) {
      console.warn('Firebase API key is missing or invalid. Auth will not work until .env.local is configured.');
      // Return a dummy object if needed, or just let it fail later.
      // But getAuth(getApp()) will crash here.
    }
    const app = getApp();
    _auth = getAuth(app);
  }
  return _auth;
}

export function getFirebaseDb(): Firestore {
  if (!_db) {
    const app = getApp();
    _db = getFirestore(app);

    // Enable offline persistence (only on client side)
    if (typeof window !== 'undefined') {
      enableMultiTabIndexedDbPersistence(_db)
        .catch((err: { code: string }) => {
          if (err.code === 'failed-precondition') {
            console.warn('Firestore Persistence failed (multiple tabs open)');
          } else if (err.code === 'unimplemented') {
            console.warn('Firestore Persistence not supported by browser');
          }
        });
    }
  }
  return _db;
}

export function getFirebaseStorage(): FirebaseStorage {
  if (!_storage) _storage = getStorage(getApp());
  return _storage;
}

// Convenience re-exports for backward compatibility
export const auth = typeof window !== 'undefined' ? getFirebaseAuth() : (null as unknown as Auth);
export const db = typeof window !== 'undefined' ? getFirebaseDb() : (null as unknown as Firestore);
export const storage = typeof window !== 'undefined' ? getFirebaseStorage() : (null as unknown as FirebaseStorage);
