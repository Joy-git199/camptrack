import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBfS2kZMqNqRbglPSWnFqLhjDlVt4HwG50",
  authDomain: "camptrack-68fa4.firebaseapp.com",
  projectId: "camptrack-68fa4",
  storageBucket: "camptrack-68fa4.firebasestorage.app",
  messagingSenderId: "550891951991",
  appId: "1:550891951991:web:fd595f492ed35ec8a07372",
  measurementId: "G-ZKB7G9BEX1"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

export const storage = getStorage(app);
