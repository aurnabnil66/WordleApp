import {GoogleSignin} from '@react-native-google-signin/google-signin';

// Configure once at startup (it used to run on every render of two screens).
// The Web client ID comes from the Firebase console: Authentication ->
// Sign-in method -> Google -> Web SDK configuration.
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

if (!webClientId) {
  console.warn(
    'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is not set; Google sign-in will fail. See .env.example.',
  );
}

GoogleSignin.configure({
  webClientId,
  offlineAccess: true,
});
