import {useQuery} from '@tanstack/react-query';

import {DictionaryError, fetchWordEntry} from './api';

export const wordEntryQueryKey = (word: string) =>
  ['dictionary', 'entry', word.trim().toLowerCase()] as const;

// Definitions rarely change, so cache them for the session.
export function useWordEntry(word: string | null) {
  const term = word?.trim().toLowerCase() ?? '';
  return useQuery({
    queryKey: wordEntryQueryKey(term),
    queryFn: ({signal}) => fetchWordEntry(term, signal),
    enabled: term.length > 0,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 60,
    // A 4xx (other than 404, which resolves to null) won't fix itself.
    retry: (failureCount, error) =>
      !(
        error instanceof DictionaryError &&
        error.status !== undefined &&
        error.status < 500
      ) && failureCount < 2,
  });
}
