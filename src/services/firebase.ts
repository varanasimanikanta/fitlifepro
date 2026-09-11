import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth, createUserWithEmailAndPassword, initializeApp, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';
import type { User, UserProfile } from '../types.ts';

const firebaseConfig = {
  apiKey: 'AIzaSyAuZCdHY25B-FtOyKxdKi_GJ91PH3VfEvk',
  authDomain: 'fitlife-ec81d.firebaseapp.com',
  projectId: 'fitlife-ec81d',
  storageBucket: 'fitlife-ec81d.firebasestorage.app',
  messagingSenderId: '486761947175',
  appId: '1:486761947175:web:ea0ebd44581e429c3f6e02',
  measurementId: 'G-GDT7CH1BFY',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const firestore = getFirestore(firebaseApp);

export const analyticsPromise =
  typeof window !== 'undefined'
    ? isSupported().then((supported) => (supported ? getAnalytics(firebaseApp) : null))
    : Promise.resolve(null);

export async function authenticateFirebaseEmail(email: string, password: string): Promise<void> {
  try {
    await signInWithEmailAndPassword(firebaseAuth, email, password);
  } catch (error: any) {
    if (error?.code !== 'auth/user-not-found' && error?.code !== 'auth/invalid-credential') {
      throw error;
    }
    await createUserWithEmailAndPassword(firebaseAuth, email, password);
  }
}

export async function syncAuthenticatedUser(user: User, profile: UserProfile): Promise<void> {
  const firebaseUser = firebaseAuth.currentUser;
  if (!firebaseUser) {
    console.warn('[FITLIFE Firebase] No Firebase Auth session; user was not saved.');
    return;
  }

  try {
    await setDoc(
      doc(firestore, 'users', firebaseUser.uid),
      {
        ...user,
        appUserId: user.id,
        firebaseUserId: firebaseUser.uid,
        profile,
        lastLoginAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    console.warn('[FITLIFE Firebase] Could not save authenticated user:', error);
  }
}
