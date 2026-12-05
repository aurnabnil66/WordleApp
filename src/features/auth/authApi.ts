import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from '@react-native-firebase/auth';
import {doc, serverTimestamp, setDoc} from '@react-native-firebase/firestore';
import {GoogleSignin} from '@react-native-google-signin/google-signin';

import {firebaseAuth, firestoreDb} from '../../lib/firebase';

export interface EmailCredentials {
  email: string;
  password: string;
}

export interface RegisterInput extends EmailCredentials {
  fullName: string;
}

export async function signInWithEmail({email, password}: EmailCredentials) {
  await signInWithEmailAndPassword(firebaseAuth(), email, password);
}

export async function registerWithEmail({
  fullName,
  email,
  password,
}: RegisterInput) {
  const {user} = await createUserWithEmailAndPassword(
    firebaseAuth(),
    email,
    password,
  );
  await updateProfile(user, {displayName: fullName});
  // Profile document. Never store the password: Firebase Auth owns it.
  await setDoc(doc(firestoreDb(), 'users', user.uid), {
    fullName,
    email,
    createdAt: serverTimestamp(),
  });
}

/** Resolves to false when the user closes the Google account picker. */
export async function signInWithGoogle(): Promise<boolean> {
  await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
  const response = await GoogleSignin.signIn();
  if (response.type !== 'success') return false;

  const credential = GoogleAuthProvider.credential(response.data.idToken);
  await signInWithCredential(firebaseAuth(), credential);
  return true;
}

export async function signOutUser() {
  await signOut(firebaseAuth());
  // Also clear the cached Google account so the picker shows next time.
  // Harmless when the user signed in with email and password.
  await GoogleSignin.signOut().catch(() => undefined);
}
