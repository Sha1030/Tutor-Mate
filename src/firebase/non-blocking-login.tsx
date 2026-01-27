'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  UserCredential,
} from 'firebase/auth';
import { errorEmitter } from '@/firebase/error-emitter';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { doc, Firestore } from 'firebase/firestore';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): Promise<UserCredential> {
  const promise = signInAnonymously(authInstance);
  promise.catch((error) => {
    errorEmitter.emit('auth-error', error);
  });
  return promise;
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(
  authInstance: Auth,
  firestore: Firestore,
  email: string,
  password: string,
  userType: 'student' | 'admin'
): Promise<UserCredential> {
  const promise = createUserWithEmailAndPassword(authInstance, email, password);
  promise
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
  return promise;
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<UserCredential> {
  const promise = signInWithEmailAndPassword(authInstance, email, password);
  promise.catch((error) => {
    errorEmitter.emit('auth-error', error);
  });
  return promise;
}
