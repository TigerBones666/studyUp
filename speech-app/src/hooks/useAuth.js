import { useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../config/firebase';

export function useAuth() {
  const [currentUser, setCurrentUser] = useState(undefined); // undefined = loading
  const [isGuest, setIsGuest] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, user => {
      setCurrentUser(user || null);
    });
    return unsub;
  }, []);

  const signIn = async (email, password) => {
    setAuthError('');
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUp = async (email, password) => {
    setAuthError('');
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    return cred.user;
  };

  const doSignOut = async () => {
    setIsGuest(false);
    await signOut(auth);
  };

  const continueAsGuest = () => {
    setCurrentUser(null);
    setIsGuest(true);
  };

  const AUTH_ERRORS = {
    'auth/email-already-in-use': 'That email is already registered.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/user-not-found': 'No account found with that email.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/invalid-email': 'Please enter a valid email.',
    'auth/invalid-credential': 'Incorrect email or password.',
  };

  const friendlyError = (e) => AUTH_ERRORS[e.code] || e.message;

  return { currentUser, isGuest, authError, setAuthError, signIn, signUp, doSignOut, continueAsGuest, friendlyError };
}
