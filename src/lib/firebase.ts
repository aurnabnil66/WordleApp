// Firebase is initialised natively from google-services.json (Android) and
// GoogleService-Info.plist (iOS), wired up by the @react-native-firebase
// config plugins, so there is no JS initializeApp call. This module just hands
// out the default instances (React Native Firebase v27 modular API).
import {getAuth} from '@react-native-firebase/auth';
import {getFirestore} from '@react-native-firebase/firestore';

export const firebaseAuth = () => getAuth();
export const firestoreDb = () => getFirestore();
