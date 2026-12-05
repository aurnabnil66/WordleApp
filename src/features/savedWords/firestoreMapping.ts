import type {NewSavedWord} from '../../db/schema';
import {toWordEntry} from '../dictionary/providers/freeDictionary';
import type {WordEntry} from '../dictionary/types';

/** Firestore document ID and SQLite key for a word. */
export const wordKey = (word: string) => word.trim().toLowerCase();

/** Fields written to users/{uid}/savedWords/{word}. */
export function toFirestoreData(entry: WordEntry) {
  return {
    word: entry.word,
    ...(entry.phonetic ? {phonetic: entry.phonetic} : {}),
    meanings: entry.meanings,
  };
}

/**
 * Convert a Firestore saved-word document into a SQLite row. Older documents
 * hold the full dictionary API payload, so unknown fields are dropped.
 * Returns null for documents that aren't usable.
 */
export function fromFirestoreDoc(
  userId: string,
  data: Record<string, unknown>,
): NewSavedWord | null {
  const entry = toWordEntry(data);
  if (!entry) return null;

  const createdAt = data.createdAt as {toMillis?: () => number} | undefined;
  return {
    userId,
    word: wordKey(entry.word),
    phonetic: entry.phonetic ?? null,
    meanings: entry.meanings,
    createdAt: new Date(
      typeof createdAt?.toMillis === 'function' ? createdAt.toMillis() : 0,
    ),
  };
}
