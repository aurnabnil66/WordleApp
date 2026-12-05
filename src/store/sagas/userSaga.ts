import {call, put, takeLatest} from 'redux-saga/effects';
import type {PayloadAction} from '@reduxjs/toolkit';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from '@react-native-firebase/auth';
import {doc, serverTimestamp, setDoc} from '@react-native-firebase/firestore';

import {firebaseAuth, firestoreDb} from '../../lib/firebase';
import {authErrorMessage} from '../../utils/authErrors';
import {showErrorToast, showSuccessToast} from '../../utils/toast';
import {
  loginRequest,
  loginSuccess,
  loginFailure,
  registerRequest,
  registerSuccess,
  registerFailure,
  type LoginPayload,
  type RegisterPayload,
} from '../slices/userSlice';
import {syncSavedWordsSaga} from './wordSaga';

function* loginUser(
  action: PayloadAction<LoginPayload>,
): Generator<any, void, any> {
  try {
    const {email, password} = action.payload;
    const credential = yield call(
      signInWithEmailAndPassword,
      firebaseAuth(),
      email,
      password,
    );
    yield put(
      loginSuccess({
        uid: credential.user.uid,
        email: credential.user.email,
        fullName: credential.user.displayName,
      }),
    );
    showSuccessToast('Login successful');
    yield call(syncSavedWordsSaga); // to get the saved words from firestore
  } catch (error) {
    const message = authErrorMessage(error);
    yield put(loginFailure(message));
    showErrorToast(message);
  }
}

function* registerUser(
  action: PayloadAction<RegisterPayload>,
): Generator<any, void, any> {
  try {
    const {email, password, fullName} = action.payload;

    const credential = yield call(
      createUserWithEmailAndPassword,
      firebaseAuth(),
      email,
      password,
    );
    const user = credential.user;

    yield call(updateProfile, user, {displayName: fullName});

    // Profile document. Never store the password: Firebase Auth owns it.
    yield call(() =>
      setDoc(doc(firestoreDb(), 'users', user.uid), {
        fullName,
        email,
        createdAt: serverTimestamp(),
      }),
    );

    yield put(registerSuccess({uid: user.uid, email, fullName}));
    showSuccessToast('Account created');
  } catch (error) {
    const message = authErrorMessage(error);
    yield put(registerFailure(message));
    showErrorToast(message);
  }
}

// watcher saga
export function* userSaga() {
  yield takeLatest(loginRequest.type, loginUser);
  yield takeLatest(registerRequest.type, registerUser);
}
