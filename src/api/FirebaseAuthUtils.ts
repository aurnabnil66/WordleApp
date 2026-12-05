import {signOut} from '@react-native-firebase/auth';
import {GoogleSignin} from '@react-native-google-signin/google-signin';

import {firebaseAuth} from '../lib/firebase';

export async function userLogout(): Promise<void> {
  await signOut(firebaseAuth());
  // Also clear the cached Google account so the account picker shows next time.
  // Harmless when the user signed in with email/password.
  await GoogleSignin.signOut().catch(() => undefined);
}
