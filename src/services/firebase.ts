import { getAnalytics, isSupported } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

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
export const firestore = getFirestore(firebaseApp);

export const analyticsPromise =
  typeof window !== 'undefined'
    ? isSupported().then((supported) => (supported ? getAnalytics(firebaseApp) : null))
    : Promise.resolve(null);
