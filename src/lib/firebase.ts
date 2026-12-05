// Firebase is initialised natively from google-services.json (Android) and
// GoogleService-Info.plist (iOS), wired up by the @react-native-firebase
// config plugins, so there is no JS initializeApp call. This module just hands
// out the default instances (React Native Firebase v27 modular API).
import {
  getAuth,
  onAuthStateChanged,
  type User,
} from '@react-native-firebase/auth';
import {getFirestore} from '@react-native-firebase/firestore';

export const firebaseAuth = () => getAuth();
export const firestoreDb = () => getFirestore();

// On a cold start Firebase restores the signed-in user asynchronously, so
// `currentUser` can briefly be null even for a signed-in user. This resolves
// once Firebase has reported the initial auth state.
export function getSignedInUser(): Promise<User | null> {
  const auth = firebaseAuth();
  if (auth.currentUser) {
    return Promise.resolve(auth.currentUser);
  }
  return new Promise(resolve => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      unsubscribe();
      resolve(user);
    });
  });
}
