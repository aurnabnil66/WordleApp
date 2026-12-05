import {useQuery} from '@tanstack/react-query';

import {useDebouncedValue} from '../../hooks/useDebouncedValue';
import {DictionaryError} from './http';
import {lookupWord} from './lookup';
import {fetchSuggestions} from './providers/wiktionary';

const normalize = (word: string | null) => word?.trim().toLowerCase() ?? '';

// Retry temporary failures (network, 429, 5xx) a couple of times. Wikimedia
// asks clients to wait for Retry-After, or at least 5 seconds, after a 429.
const shouldRetry = (failureCount: number, error: unknown) =>
  failureCount < 2 &&
  (!(error instanceof DictionaryError) || error.isTemporary);

const retryDelay = (attempt: number, error: unknown) => {
  if (error instanceof DictionaryError && error.status === 429) {
    return Math.max(error.retryAfterMs ?? 0, 5000 * (attempt + 1));
  }
  return Math.min(1000 * 2 ** attempt, 8000);
};

/** Definition lookup across the dictionary sources, cached for the session. */
export function useWordLookup(word: string | null) {
  const term = normalize(word);
  return useQuery({
    queryKey: ['dictionary', 'lookup', term],
    queryFn: ({signal}) => lookupWord(term, signal),
    enabled: term.length > 0,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 60,
    retry: shouldRetry,
    retryDelay,
  });
}

// Kept sparing: Wikimedia rate-limits each client per minute.
export const MIN_SUGGESTION_LENGTH = 3;

/** Autocomplete for the search box, once typing pauses (3+ letters). */
export function useWordSuggestions(input: string) {
  const prefix = useDebouncedValue(input.trim(), 400);
  return useQuery({
    queryKey: ['dictionary', 'suggest', prefix.toLowerCase()],
    queryFn: ({signal}) => fetchSuggestions(prefix, {signal}),
    enabled: prefix.length >= MIN_SUGGESTION_LENGTH,
    staleTime: 1000 * 60 * 10,
    retry: false,
    placeholderData: previous => previous,
  });
}

/** "Did you mean" candidates for a word the dictionaries didn't know. */
export function useSpellingSuggestions(word: string | null, enabled: boolean) {
  const term = normalize(word);
  return useQuery({
    queryKey: ['dictionary', 'spelling', term],
    queryFn: ({signal}) =>
      fetchSuggestions(term, {fuzzy: true, limit: 3, signal}),
    enabled: enabled && term.length > 0,
    staleTime: Infinity,
    retry: false,
  });
}
