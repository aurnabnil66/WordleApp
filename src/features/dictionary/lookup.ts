import {DictionaryError} from './http';
import {freeDictionary} from './providers/freeDictionary';
import {wiktionary} from './providers/wiktionary';
import type {DictionaryProvider, LookupResult} from './types';

// Tried in order. The Free Dictionary API has cleaner, structured entries;
// Wiktionary covers far more words (newer slang, rarer terms).
export const providers: DictionaryProvider[] = [freeDictionary, wiktionary];

/**
 * Look a word up in each source until one has it. Resolves to null only
 * when every source answered "not found"; if a source failed and none found
 * the word, throws, so the UI can offer a retry instead of claiming the word
 * doesn't exist.
 */
export async function lookupWord(
  word: string,
  signal?: AbortSignal,
  sources: DictionaryProvider[] = providers,
): Promise<LookupResult | null> {
  let failure: unknown;
  for (const source of sources) {
    try {
      const result = await source.lookup(word, signal);
      if (result) return result;
    } catch (error) {
      if ((error as Error | null)?.name === 'AbortError') throw error;
      failure = error;
    }
  }
  if (failure) {
    throw failure instanceof DictionaryError
      ? failure
      : new DictionaryError('Dictionary lookup failed.');
  }
  return null;
}
