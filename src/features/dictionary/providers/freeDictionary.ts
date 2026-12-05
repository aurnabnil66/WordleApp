// Free Dictionary API (https://dictionaryapi.dev): no key, structured
// entries with phonetics. Its definitions come from Wiktionary.
import {assertOk, request} from '../http';
import type {
  Attribution,
  Definition,
  DictionaryProvider,
  Meaning,
  WordEntry,
} from '../types';

const BASE_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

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

function toAttribution(raw: any): Attribution {
  const license = raw?.license;
  const pageUrl = Array.isArray(raw?.sourceUrls)
    ? raw.sourceUrls[0]
    : undefined;
  return {
    sourceName: 'Free Dictionary API (Wiktionary data)',
    licenseName:
      typeof license?.name === 'string' ? license.name : 'CC BY-SA 3.0',
    licenseUrl:
      typeof license?.url === 'string'
        ? license.url
        : 'https://creativecommons.org/licenses/by-sa/3.0',
    ...(typeof pageUrl === 'string' ? {pageUrl} : {}),
  };
}

export const freeDictionary: DictionaryProvider = {
  name: 'Free Dictionary API',
  async lookup(word, signal) {
    const response = await request(`${BASE_URL}${encodeURIComponent(word)}`, {
      signal,
    });
    if (response.status === 404) return null;
    assertOk(response, 'Free Dictionary API');

    const data: unknown = await response.json();
    const raw = Array.isArray(data) ? data[0] : null;
    const entry = toWordEntry(raw);
    return entry ? {entry, attribution: toAttribution(raw)} : null;
  },
};
