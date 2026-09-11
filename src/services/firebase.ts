import { getAnalytics, isSupported } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';
import type { User, UserProfile } from '../types.ts';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const firestore = getFirestore(firebaseApp);

export const analyticsPromise =
  typeof window !== 'undefined'
    ? isSupported().then((supported) => (supported ? getAnalytics(firebaseApp) : null))
    : Promise.resolve(null);

function createDefaultProfile(firebaseUser: FirebaseUser, data?: any): UserProfile {
  return {
    userId: firebaseUser.uid,
    fullName: data?.fullName || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Fitness Athlete',
    email: firebaseUser.email || data?.email || '',
    phone: data?.phone || '',
    dob: data?.dob || '1998-01-01',
    gender: data?.gender || 'Other',
    heightCm: Number(data?.heightCm) || 175,
    weightKg: Number(data?.weightKg) || 75,
    targetWeightKg: Number(data?.targetWeightKg) || Number(data?.weightKg) || 75,
    fitnessLevel: data?.fitnessLevel || 'Beginner',
    fitnessGoal: data?.fitnessGoal || 'General Fitness',
    activityLevel: data?.activityLevel || 'Moderately Active (3-5 days/wk)',
    dietPreference: data?.dietPreference || 'Non-Vegetarian',
    foodAllergies: data?.foodAllergies || [],
    medicalRestrictions: data?.medicalRestrictions || 'None',
    preferredWorkoutTime: data?.preferredWorkoutTime || '18:00',
    sleepTime: data?.sleepTime || '22:30',
    wakeTime: data?.wakeTime || '06:30',
    bmi: 24.5,
    bmiCategory: 'Normal weight',
    bmr: 1700,
    tdee: 2600,
    dailyCaloriesTarget: 2600,
    dailyProteinTargetGrams: 150,
    dailyCarbsTargetGrams: 325,
    dailyFatTargetGrams: 75,
    dailyFiberTargetGrams: 35,
    dailyWaterTargetLiters: 3,
    dailySleepTargetHours: 8,
    workoutStreakDays: 0,
  };
}

function toAppUser(firebaseUser: FirebaseUser, profile: UserProfile): User {
  return {
    id: firebaseUser.uid,
    fullName: profile.fullName,
    email: firebaseUser.email || profile.email,
    phone: profile.phone,
    role: 'user',
    createdAt: firebaseUser.metadata.creationTime || new Date().toISOString(),
  };
}

async function saveFirebaseUser(firebaseUser: FirebaseUser, profile: UserProfile): Promise<{ user: User; profile: UserProfile }> {
  const user = toAppUser(firebaseUser, profile);
  await setDoc(
    doc(firestore, 'users', firebaseUser.uid),
    {
      ...user,
      appUserId: firebaseUser.uid,
      firebaseUserId: firebaseUser.uid,
      profile,
      lastLoginAt: serverTimestamp(),
    },
    { merge: true }
  );
  return { user, profile };
}

export async function signInFirebaseEmail(email: string, password: string): Promise<{ token: string; user: User; profile: UserProfile }> {
  const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
  const snapshot = await getDoc(doc(firestore, 'users', credential.user.uid));
  const profile = (snapshot.data()?.profile as UserProfile | undefined) || createDefaultProfile(credential.user);
  const result = await saveFirebaseUser(credential.user, profile);
  return { token: credential.user.uid, ...result };
}

export async function registerFirebaseEmail(data: any): Promise<{ token: string; user: User; profile: UserProfile }> {
  const credential = await createUserWithEmailAndPassword(firebaseAuth, data.email.trim(), data.password);
  if (data.fullName) {
    await updateProfile(credential.user, { displayName: data.fullName.trim() });
  }
  const profile = createDefaultProfile(credential.user, data);
  const result = await saveFirebaseUser(credential.user, profile);
  return { token: credential.user.uid, ...result };
}

export async function getFirebaseSession(): Promise<{ token: string; user: User; profile: UserProfile } | null> {
  const firebaseUser = await new Promise<FirebaseUser | null>((resolve) => {
    if (firebaseAuth.currentUser) {
      resolve(firebaseAuth.currentUser);
      return;
    }
    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });
  if (!firebaseUser) return null;

  const snapshot = await getDoc(doc(firestore, 'users', firebaseUser.uid));
  const profile = (snapshot.data()?.profile as UserProfile | undefined) || createDefaultProfile(firebaseUser);
  const result = await saveFirebaseUser(firebaseUser, profile);
  return { token: firebaseUser.uid, ...result };
}

export async function signOutFirebase(): Promise<void> {
  await signOut(firebaseAuth);
}
