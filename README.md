# WordleApp

A dictionary app: look up English words and keep a personal list of saved words, synced to your account. Built with Expo (SDK 58), Expo Router, and Firebase (Auth and Firestore).

## Requirements

- Node 22 or later
- Android Studio with an Android SDK, and JDK 17
- Xcode, for iOS builds

This app uses native modules (React Native Firebase and Google Sign-In), so it runs in a **development build**, not in Expo Go.

## Setup

```sh
npm install
cp .env.example .env.local   # then fill in EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID
```

Firebase is configured from native config files in the project root:

| Platform | File | Status |
| --- | --- | --- |
| Android | `google-services.json` | committed |
| iOS | `GoogleService-Info.plist` | **must be added**: in the Firebase console, add an iOS app with bundle ID `com.wordleapp` and download the file here |

## Running

```sh
npm run android   # npx expo run:android: builds and installs a dev build
npm run ios       # npx expo run:ios
npm start         # starts Metro for an installed dev build
```

`ios/` and `android/` are generated from `app.config.ts` by `npx expo prebuild` and are git-ignored. Don't edit them by hand; change `app.config.ts` or add a config plugin instead. `npm run prebuild` regenerates them from scratch.

## Scripts

| Command | What it does |
| --- | --- |
| `npm test` | Jest unit tests (`__tests__/`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | `expo lint` |
| `npx expo-doctor` | Check dependency versions and config |

## Project layout

```
src/
  app/            Expo Router routes (each file is a screen)
    (auth)/       login, create-account (only reachable when signed out)
    (tabs)/       search, saved, profile (only reachable when signed in)
  screens/        Screen components used by the routes
  components/     Shared UI components
  store/          Redux Toolkit slices and sagas (to be replaced, see below)
  lib/            Firebase and Google Sign-In setup
  api/            Dictionary API and auth helpers
```

## Roadmap

1. ~~Move to Expo and Expo Router~~ (done)
2. Replace Redux and redux-saga with Firebase auth context, TanStack Query, and Drizzle on SQLite
3. Offline support: SQLite as the local store with two-way Firestore sync, and an MMKV-persisted query cache
4. Swappable dictionary providers: Merriam-Webster as primary, dictionaryapi.dev as fallback, Datamuse suggestions, and lookups cached in SQLite
