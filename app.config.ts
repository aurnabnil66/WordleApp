import type {ConfigContext, ExpoConfig} from 'expo/config';

// Native folders (ios/, android/) are generated from this file by
// `bunx expo prebuild`; don't edit them by hand.
//
// Firebase is initialised natively from these files. GoogleService-Info.plist
// must be downloaded from the Firebase console (add an iOS app with bundle ID
// com.wordleapp) before any iOS prebuild or build: without it, prebuilding
// iOS fails. Until then use `bun run prebuild:android` / `bun run android`;
// Android works with the google-services.json already in the repo.
export default ({config}: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'WordleApp',
  slug: 'wordleapp',
  version: '1.0.0',
  platforms: ['ios', 'android'],
  orientation: 'portrait',
  scheme: 'wordleapp',
  icon: './src/assets/wordle_logo.png',
  userInterfaceStyle: 'light',
  ios: {
    bundleIdentifier: 'com.wordleapp',
    supportsTablet: false,
    googleServicesFile: './GoogleService-Info.plist',
  },
  android: {
    package: 'com.wordleapp',
    googleServicesFile: './google-services.json',
    adaptiveIcon: {
      foregroundImage: './src/assets/wordle_logo.png',
      backgroundColor: '#16056B',
    },
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#16056B',
        image: './src/assets/wordle_logo.png',
        imageWidth: 160,
      },
    ],
    '@react-native-firebase/app',
    '@react-native-firebase/auth',
    // With Firebase, the plugin reads the iOS URL scheme from GoogleService-Info.plist.
    '@react-native-google-signin/google-signin',
    [
      'expo-build-properties',
      {
        // React Native Firebase 27 pulls the Firebase Apple SDK through Swift
        // Package Manager, which requires dynamic frameworks.
        ios: {useFrameworks: 'dynamic'},
        // React Native Firebase 27 requires Kotlin >= 2.4.0: firebase-auth 25
        // ships Kotlin 2.4 metadata, and Expo SDK 58 defaults to 2.2.
        // https://github.com/invertase/react-native-firebase/blob/main/docs/migrating-to-v27.mdx
        android: {kotlinVersion: '2.4.0'},
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
});
