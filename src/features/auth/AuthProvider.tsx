import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {onAuthStateChanged, reload} from '@react-native-firebase/auth';

import {firebaseAuth} from '../../lib/firebase';

// Plain fields only, so screens never hold on to the native User object.
export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  /** True until Firebase reports the restored session on launch. */
  isLoading: boolean;
  /** Re-read the current user, e.g. after updating the display name. */
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const toAuthUser = (
  user: {uid: string; email: string | null; displayName: string | null} | null,
): AuthUser | null =>
  user
    ? {uid: user.uid, email: user.email, displayName: user.displayName}
    : null;

export function AuthProvider({children}: {children: ReactNode}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Firebase persists the session natively and calls this once on launch.
    return onAuthStateChanged(firebaseAuth(), firebaseUser => {
      setUser(toAuthUser(firebaseUser));
      setIsLoading(false);
    });
  }, []);

  const refreshUser = useCallback(async () => {
    const current = firebaseAuth().currentUser;
    if (!current) return;
    await reload(current);
    setUser(toAuthUser(firebaseAuth().currentUser));
  }, []);

  const value = useMemo(
    () => ({user, isLoading, refreshUser}),
    [user, isLoading, refreshUser],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return context;
}

/** For screens that only render while signed in (the (tabs) group). */
export function useSignedInUser(): AuthUser {
  const {user} = useAuth();
  if (!user) {
    throw new Error('useSignedInUser called while signed out.');
  }
  return user;
}
