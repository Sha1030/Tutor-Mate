'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';
import { errorEmitter } from '@/firebase/error-emitter';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { doc, Firestore } from 'firebase/firestore';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance).catch((error) => {
    errorEmitter.emit('auth-error', error);
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, firestore: Firestore, email: string, password: string, userType: 'student' | 'admin'): void {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  createUserWithEmailAndPassword(authInstance, email, password)
    .then(userCredential => {
        const user = userCredential.user;
        if (userType === 'student') {
            const userDocRef = doc(firestore, "users", user.uid);
            setDocumentNonBlocking(userDocRef, { id: user.uid, email: user.email, academicRecordId: `record_for_${user.uid}` }, {});
        } else if (userType === 'admin') {
            const adminDocRef = doc(firestore, "roles_admin", user.uid);
            setDocumentNonBlocking(adminDocRef, { id: user.uid, email: user.email }, {});
        }
    })
    .catch((error) => {
        errorEmitter.emit('auth-error', error);
    });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
  signInWithEmailAndPassword(authInstance, email, password).catch((error) => {
    errorEmitter.emit('auth-error', error);
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}
