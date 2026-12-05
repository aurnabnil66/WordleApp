// English Wiktionary: no key, the widest coverage (including recent slang).
// Definitions use the Wikimedia REST "page/definition" endpoint, which
// Wikimedia labels experimental, so it is only used as a fallback.
// Suggestions use the stable MediaWiki Action API (opensearch).
import {assertOk, request, wikimediaHeaders} from '../http';
import type {
  Definition,
  DictionaryProvider,
  Meaning,
  WordEntry,
} from '../types';

const REST_URL = 'https://en.wiktionary.org/api/rest_v1/page/definition/';
const ACTION_API_URL = 'https://en.wiktionary.org/w/api.php';
const PAGE_URL = 'https://en.wiktionary.org/wiki/';

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

/** Wiktionary definitions are HTML fragments; reduce them to plain text. */
export function htmlToText(html: string): string {
  return (
    html
      // Inline <style>/<script> blocks carry CSS or code, not text.
      .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/<[^>]*>/g, '')
      .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
        if (code[0] === '#') {
          const point =
            code[1] === 'x' || code[1] === 'X'
              ? parseInt(code.slice(2), 16)
              : parseInt(code.slice(1), 10);
          return Number.isFinite(point) ? String.fromCodePoint(point) : match;
        }
        return ENTITIES[code.toLowerCase()] ?? match;
      })
      .replace(/\s+/g, ' ')
      .trim()
  );
}

/** Parse a page/definition response; only the English section is used. */
export function parseWiktionaryDefinitions(
  word: string,
  data: unknown,
): WordEntry | null {
  const sections = (data as {en?: unknown} | null)?.en;
  if (!Array.isArray(sections)) return null;

  const meanings: Meaning[] = sections.flatMap((section: any): Meaning[] => {
    if (!section || typeof section.partOfSpeech !== 'string') return [];
    const definitions: Definition[] = (
      Array.isArray(section.definitions) ? section.definitions : []
    ).flatMap((d: any): Definition[] => {
      const text =
        typeof d?.definition === 'string' ? htmlToText(d.definition) : '';
      if (!text) return [];
      const rawExample =
        d.parsedExamples?.[0]?.example ??
        (Array.isArray(d.examples) ? d.examples[0] : undefined);
      const example =
        typeof rawExample === 'string' ? htmlToText(rawExample) : '';
      return [{definition: text, ...(example ? {example} : {})}];
    });
    return definitions.length > 0
      ? [{partOfSpeech: section.partOfSpeech.toLowerCase(), definitions}]
      : [];
  });

  return meanings.length > 0 ? {word, meanings} : null;
}

export const wiktionary: DictionaryProvider = {
  name: 'Wiktionary',
  async lookup(word, signal) {
    const response = await request(
      `${REST_URL}${encodeURIComponent(word)}?redirect=true`,
      {headers: wikimediaHeaders, signal},
    );
    if (response.status === 404) return null;
    assertOk(response, 'Wiktionary');

    const entry = parseWiktionaryDefinitions(word, await response.json());
    if (!entry) return null;
    return {
      entry,
      attribution: {
        sourceName: 'Wiktionary',
        licenseName: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        pageUrl: `${PAGE_URL}${encodeURIComponent(word)}`,
      },
    };
  },
};

// Titles that look like single words or short phrases (any script).
const WORDLIKE = /^[\p{L}\p{M}' -]+$/u;

/** Parse an opensearch response: ["query", [titles], [descriptions], [urls]]. */
export function parseOpenSearch(data: unknown, exclude?: string): string[] {
  const titles = Array.isArray(data) && Array.isArray(data[1]) ? data[1] : [];
  const seen = new Set<string>(exclude ? [exclude.toLowerCase()] : []);
  const words: string[] = [];
  for (const title of titles) {
    if (typeof title !== 'string' || !WORDLIKE.test(title)) continue;
    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    words.push(title);
  }
  return words;
}

/**
 * Words starting with `search` (autocomplete), or, with `fuzzy`, words
 * spelled like it ("did you mean"). The search term itself is left out.
 */
export async function fetchSuggestions(
  search: string,
  {
    fuzzy = false,
    limit = 6,
    signal,
  }: {
    fuzzy?: boolean;
    limit?: number;
    signal?: AbortSignal;
  } = {},
): Promise<string[]> {
  const params = new URLSearchParams({
    action: 'opensearch',
    search,
    namespace: '0',
    limit: String(limit + 2), // room for entries filtered out below
    format: 'json',
    ...(fuzzy ? {profile: 'fuzzy'} : {}),
  });
  const response = await request(`${ACTION_API_URL}?${params}`, {
    headers: wikimediaHeaders,
    signal,
  });
  assertOk(response, 'Wiktionary');
  return parseOpenSearch(await response.json(), search).slice(0, limit);
}
