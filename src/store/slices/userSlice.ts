import {createSlice, PayloadAction} from '@reduxjs/toolkit';

// Only plain, serializable data goes into the store (it is persisted to disk).
export interface AppUser {
  uid: string;
  email: string | null;
  fullName: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

interface UserState {
  user: AppUser | null;
  error: string | null;
  isLoading: boolean;
  isLoggedIn: boolean;
}

const initialState: UserState = {
  user: null,
  error: null,
  isLoading: false,
  isLoggedIn: false,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // Actions for login
    loginRequest: (state, _action: PayloadAction<LoginPayload>) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<AppUser>) => {
      state.isLoading = false;
      state.user = action.payload;
      state.error = null;
      state.isLoggedIn = true;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.user = null;
      state.error = action.payload;
    },

    // Actions for registration. Firebase signs the new user in, so a
    // successful registration also logs the user into the app.
    registerRequest: (state, _action: PayloadAction<RegisterPayload>) => {
      state.isLoading = true;
      state.error = null;
    },
    registerSuccess: (state, action: PayloadAction<AppUser>) => {
      state.isLoading = false;
      state.user = action.payload;
      state.error = null;
      state.isLoggedIn = true;
    },
    registerFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.user = null;
      state.error = action.payload;
    },

    // Logout Action
    logout: state => {
      state.user = null;
      state.isLoading = false;
      state.error = null;
      state.isLoggedIn = false;
    },
  },
});

export const {
  loginRequest,
  loginSuccess,
  loginFailure,
  registerRequest,
  registerSuccess,
  registerFailure,
  logout,
} = userSlice.actions;

export const userReducer = userSlice.reducer;
