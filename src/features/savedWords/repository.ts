import {and, desc, eq, lt, notInArray, sql} from 'drizzle-orm';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';

import {db} from '../../db/client';
import {savedWords, type SavedWord} from '../../db/schema';
import {firestoreDb} from '../../lib/firebase';
import type {WordEntry} from '../dictionary/types';
import {fromFirestoreDoc, toFirestoreData, wordKey} from './firestoreMapping';

const remoteCollection = (userId: string) =>
  collection(firestoreDb(), 'users', userId, 'savedWords');

/** Live-queryable list of a user's saved words, newest first. */
export const savedWordsQuery = (userId: string) =>
  db
    .select()
    .from(savedWords)
    .where(eq(savedWords.userId, userId))
    .orderBy(desc(savedWords.createdAt));

export async function isWordSaved(userId: string, word: string) {
  const rows = await db
    .select({word: savedWords.word})
    .from(savedWords)
    .where(
      and(eq(savedWords.userId, userId), eq(savedWords.word, wordKey(word))),
    )
    .limit(1);
  return rows.length > 0;
}

/**
 * Save locally first (the list updates instantly), then to Firestore. If the
 * Firestore write fails, the local row is removed again and the error is
 * rethrown, so the two never silently disagree. Step 3 of the roadmap swaps
 * this for a pending-changes queue that works offline.
 */
export async function saveWord(userId: string, entry: WordEntry) {
  const key = wordKey(entry.word);
  await db
    .insert(savedWords)
    .values({
      userId,
      word: key,
      phonetic: entry.phonetic ?? null,
      meanings: entry.meanings,
      createdAt: new Date(),
    })
    .onConflictDoNothing();

  try {
    await setDoc(doc(remoteCollection(userId), key), {
      ...toFirestoreData(entry),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    await db
      .delete(savedWords)
      .where(and(eq(savedWords.userId, userId), eq(savedWords.word, key)));
    throw error;
  }
}

/** Delete locally, then in Firestore; restore the local row if that fails. */
export async function removeWord(userId: string, row: SavedWord) {
  await db
    .delete(savedWords)
    .where(and(eq(savedWords.userId, userId), eq(savedWords.word, row.word)));

  try {
    await deleteDoc(doc(remoteCollection(userId), row.word));
  } catch (error) {
    await db.insert(savedWords).values(row).onConflictDoNothing();
    throw error;
  }
}

/**
 * Bring a user's local list in line with Firestore and return the number of
 * words pulled. Remote rows are upserted; local rows missing remotely are
 * removed, but only if they existed before this pull started, so a word saved
 * while the pull is in flight isn't wiped by the older snapshot. That is safe
 * because every local change is confirmed in Firestore before it sticks.
 */
export async function pullSavedWords(userId: string) {
  const startedAt = new Date();
  const snapshot = await getDocs(remoteCollection(userId));
  const rows = snapshot.docs.flatMap(d => {
    const row = fromFirestoreDoc(userId, d.data());
    return row ? [row] : [];
  });
  const remoteWords = rows.map(row => row.word);

  await db.transaction(async tx => {
    await tx
      .delete(savedWords)
      .where(
        and(
          eq(savedWords.userId, userId),
          lt(savedWords.createdAt, startedAt),
          remoteWords.length > 0
            ? notInArray(savedWords.word, remoteWords)
            : undefined,
        ),
      );
    if (rows.length > 0) {
      await tx
        .insert(savedWords)
        .values(rows)
        .onConflictDoUpdate({
          target: [savedWords.userId, savedWords.word],
          set: {
            phonetic: sql`excluded.phonetic`,
            meanings: sql`excluded.meanings`,
            createdAt: sql`excluded.created_at`,
          },
        });
    }
  });
  return rows.length;
}
