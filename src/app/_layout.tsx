import '@/lib/firebase';
import '@/lib/googleSignIn';

import {useEffect, useState} from 'react';
import {AppState, Text, View} from 'react-native';
import {Stack, SplashScreen} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {PaperProvider} from 'react-native-paper';
import {
  focusManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import {useMigrations} from 'drizzle-orm/expo-sqlite/migrator';
import {Toaster} from 'sonner-native';

import {db} from '@/db/client';
import migrations from '@/db/migrations/migrations';
import {AuthProvider, useAuth} from '@/features/auth/AuthProvider';
import AnimatedSplash from '@/screens/SplashScreen/SplashScreen';

// Keep the native splash up until the session and database are ready.
SplashScreen.preventAutoHideAsync();

// How long the animated logo splash stays on screen after launch.
const ANIMATED_SPLASH_MS = 1300;

const queryClient = new QueryClient();

// Let TanStack Query refetch stale data when the app returns to the foreground.
function useAppStateFocus() {
  useEffect(() => {
    const subscription = AppState.addEventListener('change', status => {
      focusManager.setFocused(status === 'active');
    });
    return () => subscription.remove();
  }, []);
}

function RootNavigator() {
  const {user} = useAuth();
  const isSignedIn = user !== null;

  return (
    <Stack screenOptions={{headerShown: false}}>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

function AppContent() {
  const {isLoading: isAuthLoading} = useAuth();
  const {success: isDbReady, error: dbError} = useMigrations(db, migrations);
  const [showAnimatedSplash, setShowAnimatedSplash] = useState(true);
  const isReady = !isAuthLoading && (isDbReady || dbError !== undefined);

  useEffect(() => {
    if (!isReady) return;
    SplashScreen.hide();
    const timer = setTimeout(
      () => setShowAnimatedSplash(false),
      ANIMATED_SPLASH_MS,
    );
    return () => clearTimeout(timer);
  }, [isReady]);

  if (!isReady) return null; // the native splash is still showing

  if (dbError) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}>
        <Text style={{fontSize: 18, fontWeight: 'bold', marginBottom: 8}}>
          Something went wrong
        </Text>
        <Text style={{textAlign: 'center'}}>
          The app couldn&apos;t set up its local storage. Please restart it.
        </Text>
      </View>
    );
  }

  return showAnimatedSplash ? <AnimatedSplash /> : <RootNavigator />;
}

export default function RootLayout() {
  useAppStateFocus();

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <PaperProvider>
              <StatusBar style="light" />
              <AppContent />
              <Toaster position="bottom-center" />
            </PaperProvider>
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
