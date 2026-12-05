import '@/lib/firebase';
import '@/lib/googleSignIn';

import {useEffect, useState} from 'react';
import {Stack, SplashScreen} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {PaperProvider} from 'react-native-paper';
import {Provider as StoreProvider, useSelector} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import {Toaster} from 'sonner-native';

import {persistor, store, type RootState} from '@/store/store';
import AnimatedSplash from '@/screens/SplashScreen/SplashScreen';

// Keep the native splash up until the persisted store has rehydrated.
SplashScreen.preventAutoHideAsync();

// How long the animated logo splash stays on screen after launch.
const ANIMATED_SPLASH_MS = 1300;

function RootNavigator() {
  const isLoggedIn = useSelector((state: RootState) => state.user.isLoggedIn);

  return (
    <Stack screenOptions={{headerShown: false}}>
      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

function AppContent() {
  const [showAnimatedSplash, setShowAnimatedSplash] = useState(true);

  useEffect(() => {
    // PersistGate only renders this once the store is ready.
    SplashScreen.hide();
    const timer = setTimeout(
      () => setShowAnimatedSplash(false),
      ANIMATED_SPLASH_MS,
    );
    return () => clearTimeout(timer);
  }, []);

  return showAnimatedSplash ? <AnimatedSplash /> : <RootNavigator />;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <StoreProvider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <PaperProvider>
              <StatusBar style="light" />
              <AppContent />
              <Toaster position="bottom-center" />
            </PaperProvider>
          </PersistGate>
        </StoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
