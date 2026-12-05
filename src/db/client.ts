import {drizzle} from 'drizzle-orm/expo-sqlite';
import {openDatabaseSync} from 'expo-sqlite';

import * as schema from './schema';

// enableChangeListener lets Drizzle's useLiveQuery re-render on writes.
const expoDb = openDatabaseSync('wordle.db', {enableChangeListener: true});
expoDb.execSync('PRAGMA journal_mode = WAL;');

export const db = drizzle(expoDb, {schema});
