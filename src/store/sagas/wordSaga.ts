import {takeEvery, call, put} from 'redux-saga/effects';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';
import {PayloadAction} from '@reduxjs/toolkit';
import {firestoreDb, getSignedInUser} from '../../lib/firebase';
import {
  WordData,
  addWord,
  removeWord,
  clearWords,
  setSavedWords, // New action we'll add to the slice
} from '../slices/wordsSlice';

// Save word to Firestore
function* handleAddWord(
  action: PayloadAction<WordData>,
): Generator<any, void, any> {
  try {
    const user = yield call(getSignedInUser);
    if (!user) return;

    const wordRef = doc(
      firestoreDb(),
      'users',
      user.uid,
      'savedWords',
      action.payload.word.toLowerCase(),
    );

    const snapshot = yield call(getDoc, wordRef);

    if (!snapshot.exists()) {
      yield call(() =>
        setDoc(wordRef, {
          ...action.payload,
          createdAt: serverTimestamp(),
        }),
      );
      console.log(`✅ Word "${action.payload.word}" saved to Firestore`);
    } else {
      console.log(`ℹ️ Word "${action.payload.word}" already exists`);
    }
  } catch (error) {
    console.error('❌ Failed to save word:', error);
  }
}

// Remove word from Firestore
function* handleRemoveWord(
  action: PayloadAction<string>,
): Generator<any, void, any> {
  try {
    const user = yield call(getSignedInUser);
    if (!user) return;

    const wordRef = doc(
      firestoreDb(),
      'users',
      user.uid,
      'savedWords',
      action.payload.toLowerCase(),
    );

    yield call(deleteDoc, wordRef);
    console.log(`🗑️ Word "${action.payload}" removed from Firestore`);
  } catch (error) {
    console.error('❌ Failed to remove word:', error);
  }
}

// Sync/get saved words - Fixed version
export function* syncSavedWordsSaga(): Generator<any, void, any> {
  try {
    const user = yield call(getSignedInUser);
    if (!user) {
      // Clear words if no user is logged in
      yield put(clearWords());
      return;
    }

    const snapshot = yield call(
      getDocs,
      query(
        collection(firestoreDb(), 'users', user.uid, 'savedWords'),
        orderBy('createdAt', 'desc'),
      ),
    );

    const words: WordData[] = [];
    snapshot.docs.forEach((doc: any) => {
      const wordData: WordData = doc.data();
      words.push(wordData);
    });

    // Use setSavedWords instead of syncSavedWords to replace all words at once
    yield put(setSavedWords(words));

    console.log(
      `✅ Synced ${words.length} saved words from Firestore for user ${user.uid}`,
    );
  } catch (error) {
    console.error('❌ Error syncing saved words:', error);
    // Clear words on error
    yield put(clearWords());
  }
}

// New saga to handle initial sync (call this when app starts or user logs in)
function* handleSyncRequest(): Generator<any, void, any> {
  yield call(syncSavedWordsSaga);
}

// Creating word saga
export default function* wordSaga() {
  yield takeEvery(addWord.type, handleAddWord);
  yield takeEvery(removeWord.type, handleRemoveWord);
  yield takeEvery('SYNC_SAVED_WORDS_REQUEST', handleSyncRequest); // New action type
}
