import {integer, primaryKey, sqliteTable, text} from 'drizzle-orm/sqlite-core';

import type {Meaning} from '../features/dictionary/types';

// Saved words, scoped per Firebase user so two accounts on one device never
// see each other's lists. `word` is stored lower-cased and is also the
// Firestore document ID (users/{uid}/savedWords/{word}).
export const savedWords = sqliteTable(
  'saved_words',
  {
    userId: text('user_id').notNull(),
    word: text('word').notNull(),
    phonetic: text('phonetic'),
    meanings: text('meanings', {mode: 'json'}).$type<Meaning[]>().notNull(),
    createdAt: integer('created_at', {mode: 'timestamp_ms'}).notNull(),
  },
  table => [primaryKey({columns: [table.userId, table.word]})],
);

export type SavedWord = typeof savedWords.$inferSelect;
export type NewSavedWord = typeof savedWords.$inferInsert;
