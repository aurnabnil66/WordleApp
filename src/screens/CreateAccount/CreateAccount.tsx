import React, {FC, useEffect} from 'react';
import {Text, TouchableOpacity, View, ScrollView} from 'react-native';
import {useRouter} from 'expo-router';
import AntDesign from '@react-native-vector-icons/ant-design';
import Animated, {
  useAnimatedKeyboard,
  useAnimatedStyle,
} from 'react-native-reanimated';
import {Formik} from 'formik';
import {Row, Grid} from 'react-native-easy-grid';
import {useDispatch, useSelector} from 'react-redux';

import CustomButton from '../../components/customButton/CustomButton';
import CustomTextInput from '../../components/customTextInput/CustomTextInput';
import GoogleSignInButton from '../../components/GoogleSignInButton/GoogleSignInButton';
import {createAccountFormValidationSchema} from '../../schemas/createAccount.schema';
import {registerRequest} from '../../store/slices/userSlice';
import type {RootState} from '../../store/store';
import {colors} from '../../theme/colors';
import styles from './style';

const CreateAccount: FC = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  // The saga reports the result (toast). On success the user is signed in and
  // the root layout's guard switches to the tabs; on failure isLoading resets.
  const isLoading = useSelector((state: RootState) => state.user.isLoading);

  // keyboard movement animation
  const keyboard = useAnimatedKeyboard();
  const animatedStyles = useAnimatedStyle(() => ({
    transform: [{translateY: -keyboard.height.value * 0.5}],
  }));

  useEffect(() => {
    // Reset the keyboard animation height when returning to this screen
    keyboard.height.set(0);
  }, [keyboard]);

  const handleSignUp = (values: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => {
    dispatch(
      registerRequest({
        fullName: values.fullName.trim(),
        email: values.email,
        password: values.password,
      }),
    );
  };

  const handleGoToLogin = () => {
    router.back();
  };

  return (
    <Grid style={styles.mainGridStyle}>
      {/* Header */}
      <Row style={styles.firstRowContainer}>
        <View
          style={{
            right: 100,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
          }}>
          <TouchableOpacity
            onPress={handleGoToLogin}
            accessibilityRole="button"
            accessibilityLabel="Back to login"
            hitSlop={12}>
            <AntDesign
              name="arrow-left"
              size={28}
              color={colors.buttonAndSelection}
            />
          </TouchableOpacity>
          <Text
            style={{
              fontSize: 16,
              color: colors.appBackground,
              fontWeight: '700',
            }}>
            Back to Login
          </Text>
        </View>
      </Row>

      {/* Login Form */}
      <Row>
        <Animated.View style={[styles.secondRowContainer, animatedStyles]}>
          <View style={styles.secondRowHeaderPosition}>
            <Text style={styles.secondRowHeaderText1}>
              {' '}
              Welcome to W O R D L E
            </Text>
            <Text style={styles.secondRowHeaderText2}>
              Create an account to continue
            </Text>
          </View>

          <ScrollView contentContainerStyle={{flexGrow: 1, paddingBottom: 20}}>
            <Formik
              initialValues={{
                fullName: '',
                email: '',
                password: '',
                confirmPassword: '',
              }}
              onSubmit={handleSignUp}
              validationSchema={createAccountFormValidationSchema}>
              {({handleChange, handleSubmit, values, errors, touched}) => (
                <>
                  <View style={{marginTop: 22}}>
                    <CustomTextInput
                      label="Full Name"
                      placeholder="Full Name"
                      value={values.fullName}
                      onChangeText={handleChange('fullName')}
                      autoCapitalize="words"
                      autoComplete="name"
                      textContentType="name"
                      isError={touched.fullName && !!errors.fullName}
                      errorText={touched.fullName ? errors.fullName : undefined}
                    />
                  </View>
                  <View style={{marginTop: 24}}>
                    <CustomTextInput
                      label="Email"
                      placeholder="Email"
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
                  <View style={{marginTop: 24}}>
                    <CustomTextInput
                      label="Password"
                      placeholder="Password"
                      value={values.password}
                      onChangeText={handleChange('password')}
                      autoCapitalize="none"
                      autoComplete="new-password"
                      textContentType="newPassword"
                      showIcon
                      secureTextEntry
                      isError={touched.password && !!errors.password}
                      errorText={touched.password ? errors.password : undefined}
                    />
                  </View>
                  <View style={{marginTop: 24}}>
                    <CustomTextInput
                      label="Confirm Password"
                      placeholder="Confirm Password"
                      value={values.confirmPassword}
                      onChangeText={handleChange('confirmPassword')}
                      autoCapitalize="none"
                      autoComplete="new-password"
                      textContentType="newPassword"
                      showIcon
                      secureTextEntry
                      isError={
                        touched.confirmPassword && !!errors.confirmPassword
                      }
                      errorText={
                        touched.confirmPassword
                          ? errors.confirmPassword
                          : undefined
                      }
                    />
                  </View>

                  <View style={{marginTop: 40}}>
                    <CustomButton
                      text="Sign Up"
                      onPress={() => handleSubmit()}
                      disabled={isLoading}
                    />
                  </View>
                </>
              )}
            </Formik>

            <View style={{flexDirection: 'column', alignItems: 'center'}}>
              <View style={{marginTop: 10}}>
                <Text style={styles.orText}>Or</Text>
              </View>

              <View style={{marginTop: 10}}>
                <GoogleSignInButton />
              </View>

              {/* Ask To Register */}
              <View style={styles.registerUserTextView}>
                <Text style={styles.alreadyHaveAccountText}>
                  Already have an account?
                </Text>
                <TouchableOpacity
                  onPress={handleGoToLogin}
                  accessibilityRole="link"
                  hitSlop={12}>
                  <Text style={styles.signInText}>Sign in</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </Row>
    </Grid>
  );
};

export default CreateAccount;
