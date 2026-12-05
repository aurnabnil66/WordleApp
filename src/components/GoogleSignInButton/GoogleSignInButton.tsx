import React from 'react';
import {ActivityIndicator, Image, Text, TouchableOpacity} from 'react-native';
import {
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import {useMutation} from '@tanstack/react-query';

import {signInWithGoogle} from '../../features/auth/authApi';
import {authErrorMessage} from '../../utils/authErrors';
import {showErrorToast, showSuccessToast} from '../../utils/toast';
import {colors} from '../../theme/colors';
import styles from './style';

function googleErrorMessage(error: unknown): string | null {
  if (isErrorWithCode(error)) {
    switch (error.code) {
      case statusCodes.IN_PROGRESS:
        return null; // a sign-in is already running
      case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
        return 'Google Play services are not available.';
    }
  }
  return authErrorMessage(error);
}

const GoogleSignInButton: React.FC = () => {
  // On success the auth listener sees the new user and the root layout's
  // guard switches to the tabs, which pull the saved words.
  const googleSignIn = useMutation({
    mutationFn: signInWithGoogle,
    onSuccess: signedIn => {
      if (signedIn) showSuccessToast('Login successful');
    },
    onError: error => {
      const message = googleErrorMessage(error);
      if (message) showErrorToast(message);
    },
  });
  const isSigningIn = googleSignIn.isPending;

  return (
    <TouchableOpacity
      style={styles.signInButton}
      onPress={() => googleSignIn.mutate()}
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
