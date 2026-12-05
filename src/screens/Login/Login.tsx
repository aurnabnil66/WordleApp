import React, {FC, useEffect} from 'react';
import {Text, TouchableOpacity, View, Image} from 'react-native';
import {useRouter} from 'expo-router';
import {Formik} from 'formik';
import {Row, Grid} from 'react-native-easy-grid';
import Animated, {
  SlideInDown,
  useAnimatedKeyboard,
  useAnimatedStyle,
} from 'react-native-reanimated';
import {useMutation} from '@tanstack/react-query';

import GoogleSignInButton from '../../components/GoogleSignInButton/GoogleSignInButton';
import CustomButton from '../../components/customButton/CustomButton';
import CustomTextInput from '../../components/customTextInput/CustomTextInput';
import {
  signInWithEmail,
  type EmailCredentials,
} from '../../features/auth/authApi';
import {logInFormValidationSchema} from '../../schemas/login.schema';
import {authErrorMessage} from '../../utils/authErrors';
import {showErrorToast, showSuccessToast} from '../../utils/toast';
import styles from './style';

const Login: FC = () => {
  const router = useRouter();
  // On success the auth listener sees the new user and the root layout's
  // guard switches to the tabs.
  const login = useMutation({
    mutationFn: signInWithEmail,
    onSuccess: () => showSuccessToast('Login successful'),
    onError: error => showErrorToast(authErrorMessage(error)),
  });
  const isLoading = login.isPending;

  // keyboard movement animation
  const keyboard = useAnimatedKeyboard();
  const animatedStyles = useAnimatedStyle(() => ({
    transform: [{translateY: -keyboard.height.value * 0.5}],
  }));

  useEffect(() => {
    // Reset the keyboard animation height when returning to this screen
    keyboard.height.set(0);
  }, [keyboard]);

  const handleLogin = (values: EmailCredentials) => {
    login.mutate(values);
  };

  const handleGoToSignUp = () => {
    router.push('/create-account');
  };

  return (
    <Grid style={styles.mainGridStyle}>
      {/* Header */}
      <Row style={styles.firstRowContainer}>
        <Image
          style={styles.headerImage}
          source={require('../../assets/wordle_logo.png')}
          accessibilityIgnoresInvertColors
          accessible
          accessibilityLabel="Wordle logo"
        />
      </Row>

      {/* Login Form */}
      <Row>
        <Animated.View
          entering={SlideInDown}
          style={[styles.secondRowContainer, animatedStyles]}>
          <View style={styles.secondRowHeaderPosition}>
            <Text style={styles.secondRowHeaderText1}>
              {' '}
              Welcome to W O R D L E
            </Text>
            <Text style={styles.secondRowHeaderText2}>
              Enter your credentials
            </Text>
          </View>
          <Formik
            initialValues={{email: '', password: ''}}
            onSubmit={handleLogin}
            validationSchema={logInFormValidationSchema}>
            {({handleChange, handleSubmit, values, errors, touched}) => (
              <>
                <View style={{marginTop: 27}}>
                  <CustomTextInput
                    label="Email"
                    placeholder="Enter your email"
                    value={values.email}
                    onChangeText={handleChange('email')}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    textContentType="emailAddress"
                    isError={touched.email && !!errors.email}
                    errorText={touched.email ? errors.email : undefined}
                  />
                </View>
                <View style={{marginTop: 27}}>
                  <CustomTextInput
                    label="Password"
                    placeholder="Enter your password"
                    value={values.password}
                    onChangeText={handleChange('password')}
                    autoCapitalize="none"
                    autoComplete="current-password"
                    textContentType="password"
                    showIcon
                    secureTextEntry
                    isError={touched.password && !!errors.password}
                    errorText={touched.password ? errors.password : undefined}
                  />
                </View>
                <View style={{marginTop: 38}}>
                  <CustomButton
                    text="Login"
                    onPress={() => handleSubmit()}
                    disabled={isLoading}
                  />
                </View>
              </>
            )}
          </Formik>
          <View style={{marginTop: 10}}>
            <Text style={styles.orText}>Or</Text>
          </View>

          <View style={{marginTop: 10}}>
            <GoogleSignInButton />
          </View>

          {/* Ask To Register */}
          <View style={styles.registerUserTextView}>
            <Text style={styles.doNotHaveAccountText}>
              Don&apos;t have an account?
            </Text>
            <TouchableOpacity
              onPress={handleGoToSignUp}
              disabled={isLoading}
              accessibilityRole="link"
              hitSlop={12}>
              <Text style={styles.signUpText}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Row>
    </Grid>
  );
};

export default Login;
