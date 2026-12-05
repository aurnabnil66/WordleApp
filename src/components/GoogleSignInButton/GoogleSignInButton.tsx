import React, {useState} from 'react';
import {ActivityIndicator, Image, Text, TouchableOpacity} from 'react-native';
import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import {
  GoogleAuthProvider,
  signInWithCredential,
} from '@react-native-firebase/auth';
import {useDispatch} from 'react-redux';

import {firebaseAuth} from '../../lib/firebase';
import {loginSuccess} from '../../store/slices/userSlice';
import {syncSavedWordsRequest} from '../../store/slices/wordsSlice';
import {authErrorMessage} from '../../utils/authErrors';
import {showErrorToast, showSuccessToast} from '../../utils/toast';
import {colors} from '../../theme/colors';
import styles from './style';

const GoogleSignInButton: React.FC = () => {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const dispatch = useDispatch();

  const onGoogleButtonPress = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);

    try {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      const response = await GoogleSignin.signIn();
      if (response.type !== 'success') {
        // User closed the Google account picker: not an error.
        return;
      }

      const googleCredential = GoogleAuthProvider.credential(
        response.data.idToken,
      );
      const {user} = await signInWithCredential(
        firebaseAuth(),
        googleCredential,
      );

      // Store only plain, serializable fields (the store is persisted).
      dispatch(
        loginSuccess({
          uid: user.uid,
          email: user.email,
          fullName: user.displayName,
        }),
      );
      dispatch(syncSavedWordsRequest());
      showSuccessToast('Login successful');
    } catch (error) {
      if (isErrorWithCode(error)) {
        switch (error.code) {
          case statusCodes.IN_PROGRESS:
            break; // a sign-in is already running
          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            showErrorToast('Google Play services are not available.');
            break;
          default:
            showErrorToast(authErrorMessage(error));
        }
      } else {
        console.error(error);
        showErrorToast('Google sign-in failed. Please try again.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <TouchableOpacity
      style={styles.signInButton}
      onPress={onGoogleButtonPress}
      disabled={isSigningIn}
      accessibilityRole="button"
      accessibilityLabel="Continue with Google"
      accessibilityState={{busy: isSigningIn, disabled: isSigningIn}}>
      {isSigningIn ? (
        <ActivityIndicator color={colors.componentBackground} />
      ) : (
        <>
          <Image
            style={styles.googleLogoStyle}
            source={require('../../assets/google_logo.png')}
            accessibilityIgnoresInvertColors
          />
          <Text style={styles.signInButtonText}>Continue with Google</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

export default GoogleSignInButton;
