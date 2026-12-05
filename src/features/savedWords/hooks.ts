import {useMutation, useQuery} from '@tanstack/react-query';
import {useLiveQuery} from 'drizzle-orm/expo-sqlite';

import type {SavedWord} from '../../db/schema';
import type {WordEntry} from '../dictionary/types';
import {
  pullSavedWords,
  removeWord,
  saveWord,
  savedWordsQuery,
} from './repository';

/** The user's saved words from SQLite; re-renders on every local write. */
export function useSavedWords(userId: string) {
  return useLiveQuery(savedWordsQuery(userId), [userId]);
}

/**
 * Pull the list from Firestore into SQLite. Runs when the signed-in tabs
 * mount and again whenever the Saved screen asks (pull to refresh).
 */
export function useSavedWordsSync(userId: string) {
  return useQuery({
    queryKey: ['savedWords', 'sync', userId],
    queryFn: () => pullSavedWords(userId),
    staleTime: 1000 * 60 * 5,
  });
}

export function useSaveWord(userId: string) {
  return useMutation({
    mutationFn: (entry: WordEntry) => saveWord(userId, entry),
  });
}

export function useRemoveWord(userId: string) {
  return useMutation({
    mutationFn: (row: SavedWord) => removeWord(userId, row),
  });
}
