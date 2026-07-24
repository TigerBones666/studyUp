import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAqk9emhMoj8MkA-r5w0c4tyZ3ZwYPNh0U",
  authDomain: "studyup-4fa6f.firebaseapp.com",
  projectId: "studyup-4fa6f",
  storageBucket: "studyup-4fa6f.firebasestorage.app",
  messagingSenderId: "899874316406",
  appId: "1:899874316406:web:7e600d7f2c866a40127f57",
  measurementId: "G-CF6TXSEL6Z"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
