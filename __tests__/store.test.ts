import {
  loginFailure,
  loginRequest,
  logout,
  registerSuccess,
  userReducer,
} from '../src/store/slices/userSlice';
import {addWord, savedWordsReducer} from '../src/store/slices/wordsSlice';
import {authErrorMessage} from '../src/utils/authErrors';

const user = {uid: 'u1', email: 'ada@example.com', fullName: 'Ada'};

describe('user slice', () => {
  it('logs the user in after registration', () => {
    const state = userReducer(undefined, registerSuccess(user));
    expect(state.isLoggedIn).toBe(true);
    expect(state.user).toEqual(user);
  });

  it('re-enables the form after a failed login', () => {
    let state = userReducer(
      undefined,
      loginRequest({email: 'ada@example.com', password: 'x'}),
    );
    expect(state.isLoading).toBe(true);
    state = userReducer(state, loginFailure('Incorrect email or password.'));
    expect(state.isLoading).toBe(false);
    expect(state.isLoggedIn).toBe(false);
  });
});

describe('saved words slice', () => {
  it('clears saved words on logout so the next account does not see them', () => {
    let state = savedWordsReducer(
      undefined,
      addWord({word: 'serendipity', meanings: []}),
    );
    expect(state.savedWords).toHaveLength(1);
    state = savedWordsReducer(state, logout());
    expect(state.savedWords).toHaveLength(0);
  });
});

describe('authErrorMessage', () => {
  it('maps known Firebase codes', () => {
    expect(authErrorMessage({code: 'auth/invalid-credential'})).toBe(
      'Incorrect email or password.',
    );
  });

  it('falls back to a generic message', () => {
    expect(authErrorMessage(new Error('boom'))).toBe(
      'Something went wrong. Please try again.',
    );
  });
});
