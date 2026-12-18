import { initializeApp } from 'firebase/app';
import { initializeFirestore, persistentLocalCache } from 'firebase/firestore';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDzJbraExkbTMjfc28Ivn2RKnaIkmLSQUI",
  authDomain: "kangurapp-b452e.firebaseapp.com",
  projectId: "kangurapp-b452e",
  storageBucket: "kangurapp-b452e.firebasestorage.app",
  messagingSenderId: "600666214184",
  appId: "1:600666214184:web:529671edbf96b10d4d0a1d"
};

const app = initializeApp(firebaseConfig);

export const db = initializeFirestore(app, {
  localCache: persistentLocalCache()
})

// initializeAuth without popupRedirectResolver avoids the hidden auth iframe that hangs in Capacitor WebViews
export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence]
});

// Els correus de Firebase (verificació, contrasenya) s'envien en català.
auth.languageCode = 'ca';
