# WordleApp

A dictionary app: look up English words and keep a personal list of saved words, synced to your account. Built with Expo (SDK 58), Expo Router, and Firebase (Auth and Firestore).

## Requirements

- [Bun](https://bun.sh) 1.4 or later (package manager and script runner)
- Node 22 or later (used by Expo, Metro and Jest under the hood)
- Android Studio with an Android SDK, and JDK 17
- Xcode, for iOS builds

This app uses native modules (React Native Firebase and Google Sign-In), so it runs in a **development build**, not in Expo Go.

## Setup

```sh
bun install
cp .env.example .env.local   # then fill in EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID
```

Firebase is configured from native config files in the project root:

| Platform | File | Status |
| --- | --- | --- |
| Android | `google-services.json` | committed |
| iOS | `GoogleService-Info.plist` | **must be added**: in the Firebase console, add an iOS app with bundle ID `com.wordleapp` and download the file here |

## Running

```sh
bun run android   # expo run:android: builds and installs a dev build
bun run ios       # expo run:ios
bun run start     # starts Metro for an installed dev build
```

`ios/` and `android/` are generated from `app.config.ts` by `bunx expo prebuild` and are git-ignored. Don't edit them by hand; change `app.config.ts` or add a config plugin instead. `bun run prebuild` regenerates both from scratch. It fails until `GoogleService-Info.plist` is added (see above); until then use `bun run prebuild:android`, which only regenerates `android/`. `bun run android` only prebuilds Android, so it works without the iOS file.

## Scripts

| Command | What it does |
| --- | --- |
| `bun run test` | Jest unit tests (`__tests__/`). Use `bun run test`, not `bun test`, which starts Bun's own test runner |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run lint` | `expo lint` |
| `bunx expo-doctor` | Check dependency versions and config |
| `bunx expo install <pkg>` | Add a dependency at the version that matches the Expo SDK |

## Project layout

```
src/
  app/              Expo Router routes (each file is a screen)
    (auth)/         login, create-account (only reachable when signed out)
    (tabs)/         search, saved, profile (only reachable when signed in)
  features/
    auth/           AuthProvider (Firebase session as React context), sign-in/up/out
    dictionary/     dictionary sources, lookup fallback chain and hooks
    savedWords/     SQLite repository, Firestore mapping and hooks
  db/               Drizzle schema, SQLite client and generated migrations
  screens/          Screen components used by the routes
  components/       Shared UI components
  lib/              Firebase and Google Sign-In setup
```

## Data

- **Auth**: Firebase Auth is the source of truth, exposed through `AuthProvider` / `useAuth()`.
- **Dictionary lookups**: TanStack Query (`useWordLookup`), cached for the session. See *Dictionary sources* below.
- **Saved words**: stored per user in SQLite (Drizzle) and read with a live query, mirrored to Firestore at `users/{uid}/savedWords/{word}`. A save or delete applies locally right away and is rolled back if the Firestore write fails. The list is pulled from Firestore when the signed-in tabs open, and on pull-to-refresh.

### Changing the database schema

Edit `src/db/schema.ts`, then run:

```sh
bun run db:generate   # writes a new migration to src/db/migrations
```

Migrations run automatically at app start.

## Dictionary sources

All sources are free and need no API key.

| Source | Used for | Notes |
| --- | --- | --- |
| [Free Dictionary API](https://dictionaryapi.dev) | definitions (tried first) | Structured entries with phonetics; data from Wiktionary |
| [Wiktionary REST API](https://en.wiktionary.org/api/rest_v1/) `page/definition` | definitions (fallback) | Widest coverage, including recent slang. Wikimedia marks this endpoint experimental, so it is only a fallback |
| [Wiktionary Action API](https://www.mediawiki.org/wiki/API:Opensearch) `opensearch` | autocomplete, "did you mean" | Stable MediaWiki API; `profile=fuzzy` for spelling suggestions |

- Each source implements `DictionaryProvider` (`src/features/dictionary/types.ts`); `lookupWord` tries them in order (`src/features/dictionary/lookup.ts`).
- Wiktionary content is CC BY-SA, so every definition shows a credit with links to the source page and license.
- Wikimedia requires a descriptive User-Agent and rate-limits clients (HTTP 429). Set `EXPO_PUBLIC_WIKIMEDIA_CONTACT` so requests carry contact details. Lookups retry after a 429, honouring `Retry-After`.

## Roadmap

1. ~~Move to Expo and Expo Router~~ (done)
2. ~~Replace Redux and redux-saga with Firebase auth context, TanStack Query, and Drizzle on SQLite~~ (done)
3. ~~Offline support and sync~~ (skipped)
4. ~~Free dictionary sources with fallback, autocomplete and spelling suggestions~~ (done)
