import type {Definition, Meaning, WordEntry} from './types';

const BASE_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

export class DictionaryError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'DictionaryError';
  }
}

// Keep only the fields the app shows and saves.
export function toWordEntry(raw: unknown): WordEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const entry = raw as Record<string, unknown>;
  if (typeof entry.word !== 'string') return null;

  const meanings: Meaning[] = Array.isArray(entry.meanings)
    ? entry.meanings.flatMap((m: any): Meaning[] => {
        if (!m || typeof m.partOfSpeech !== 'string') return [];
        const definitions: Definition[] = Array.isArray(m.definitions)
          ? m.definitions
              .filter((d: any) => d && typeof d.definition === 'string')
              .map((d: any) => ({
                definition: d.definition,
                ...(typeof d.example === 'string' ? {example: d.example} : {}),
              }))
          : [];
        return [{partOfSpeech: m.partOfSpeech, definitions}];
      })
    : [];

  return {
    word: entry.word,
    ...(typeof entry.phonetic === 'string' ? {phonetic: entry.phonetic} : {}),
    meanings,
  };
}

/**
 * Look up a word. Resolves to `null` when the dictionary has no entry
 * (HTTP 404) and throws a DictionaryError for anything else (network failure,
 * server error), so callers can tell "not found" from "try again".
 */
export async function fetchWordEntry(
  word: string,
  signal?: AbortSignal,
): Promise<WordEntry | null> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${encodeURIComponent(word)}`, {
      signal,
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    throw new DictionaryError('Could not reach the dictionary.');
  }

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new DictionaryError(
      `Dictionary request failed (${response.status}).`,
      response.status,
    );
  }

  const data: unknown = await response.json();
  return toWordEntry(Array.isArray(data) ? data[0] : null);
}
