import {DictionaryError} from '../src/features/dictionary/http';
import {lookupWord} from '../src/features/dictionary/lookup';
import {
  freeDictionary,
  toWordEntry,
} from '../src/features/dictionary/providers/freeDictionary';
import {
  fetchSuggestions,
  htmlToText,
  parseOpenSearch,
  parseWiktionaryDefinitions,
  wiktionary,
} from '../src/features/dictionary/providers/wiktionary';
import type {DictionaryProvider} from '../src/features/dictionary/types';

const freeDictionaryPayload = [
  {
    word: 'serendipity',
    phonetic: '/ˌsɛɹ.ənˈdɪp.ɪ.ti/',
    phonetics: [{text: '/ˌsɛɹ.ənˈdɪp.ɪ.ti/', audio: ''}],
    license: {name: 'CC BY-SA 3.0', url: 'https://cc.example/by-sa/3.0'},
    sourceUrls: ['https://en.wiktionary.org/wiki/serendipity'],
    meanings: [
      {
        partOfSpeech: 'noun',
        definitions: [
          {definition: 'A pleasant surprise.', synonyms: [], antonyms: []},
          {definition: 'Luck in finding things.', example: 'Pure serendipity.'},
        ],
        synonyms: [],
      },
    ],
  },
];

const wiktionaryPayload = {
  en: [
    {
      partOfSpeech: 'Noun',
      language: 'English',
      definitions: [
        {
          definition:
            '<span class="ib-brac">(</span><a href="/wiki/informal">informal</a><span>)</span> The practice of reading bad news &amp; more.',
          parsedExamples: [{example: 'Stop <b>doomscrolling</b>.'}],
        },
        {definition: '<span></span>'},
      ],
    },
  ],
  fr: [{partOfSpeech: 'Nom', definitions: [{definition: 'ignored'}]}],
};

type Reply =
  {status: number; body?: unknown; headers?: Record<string, string>} | Error;

/** Route fetch calls by URL substring. */
const mockFetch = (routes: Record<string, Reply>) => {
  globalThis.fetch = jest.fn((url: string) => {
    const match = Object.keys(routes).find(key => String(url).includes(key));
    const reply = match ? routes[match] : {status: 500};
    if (reply instanceof Error) return Promise.reject(reply);
    return Promise.resolve({
      ok: reply.status >= 200 && reply.status < 300,
      status: reply.status,
      headers: new Headers(reply.headers ?? {}),
      json: () => Promise.resolve(reply.body),
    } as unknown as Response);
  }) as jest.Mock;
};

const fetchMock = () => globalThis.fetch as jest.Mock;

describe('Free Dictionary API', () => {
  it('keeps only the fields the app uses', () => {
    expect(toWordEntry(freeDictionaryPayload[0])).toEqual({
      word: 'serendipity',
      phonetic: '/ˌsɛɹ.ənˈdɪp.ɪ.ti/',
      meanings: [
        {
          partOfSpeech: 'noun',
          definitions: [
            {definition: 'A pleasant surprise.'},
            {
              definition: 'Luck in finding things.',
              example: 'Pure serendipity.',
            },
          ],
        },
      ],
    });
  });

  it('rejects data without a word', () => {
    expect(toWordEntry({meanings: []})).toBeNull();
    expect(toWordEntry(null)).toBeNull();
  });

  it('returns the entry with the license from the payload', async () => {
    mockFetch({dictionaryapi: {status: 200, body: freeDictionaryPayload}});
    const result = await freeDictionary.lookup('serendipity');
    expect(result?.attribution).toEqual({
      sourceName: 'Free Dictionary API (Wiktionary data)',
      licenseName: 'CC BY-SA 3.0',
      licenseUrl: 'https://cc.example/by-sa/3.0',
      pageUrl: 'https://en.wiktionary.org/wiki/serendipity',
    });
  });

  it('encodes the word and treats 404 as "not found"', async () => {
    mockFetch({dictionaryapi: {status: 404}});
    await expect(freeDictionary.lookup('ice cream')).resolves.toBeNull();
    expect(fetchMock().mock.calls[0][0]).toContain('ice%20cream');
  });
});

describe('Wiktionary', () => {
  it('reduces HTML to text and decodes entities', () => {
    expect(
      htmlToText('<a href="/x">rock</a> &amp; roll&#39;s&nbsp;&#x41;'),
    ).toBe("rock & roll's A");
  });

  it('drops inline style and script blocks', () => {
    expect(
      htmlToText(
        'Charm. <style data-mw-deduplicate="x">.mw-parser-output .defdate{font-size:smaller}</style><span class="defdate">from 2021</span>',
      ),
    ).toBe('Charm. from 2021');
  });

  it('parses only the English section and skips empty definitions', () => {
    expect(
      parseWiktionaryDefinitions('doomscrolling', wiktionaryPayload),
    ).toEqual({
      word: 'doomscrolling',
      meanings: [
        {
          partOfSpeech: 'noun',
          definitions: [
            {
              definition: '(informal) The practice of reading bad news & more.',
              example: 'Stop doomscrolling.',
            },
          ],
        },
      ],
    });
  });

  it('returns null when there is no English entry', () => {
    expect(parseWiktionaryDefinitions('chat', {fr: []})).toBeNull();
  });

  it('identifies the app and links back to the entry', async () => {
    mockFetch({
      'rest_v1/page/definition': {status: 200, body: wiktionaryPayload},
    });
    const result = await wiktionary.lookup('doomscrolling');
    expect(result?.attribution.pageUrl).toBe(
      'https://en.wiktionary.org/wiki/doomscrolling',
    );
    expect(result?.attribution.licenseName).toBe('CC BY-SA 4.0');
    const headers = fetchMock().mock.calls[0][1].headers;
    expect(headers['User-Agent']).toMatch(/^WordleApp\//);
    expect(headers['Api-User-Agent']).toBe(headers['User-Agent']);
  });
});

describe('rate limiting', () => {
  it('marks 429 as temporary and keeps the Retry-After delay', async () => {
    mockFetch({
      'rest_v1/page/definition': {status: 429, headers: {'Retry-After': '7'}},
    });
    const error = await wiktionary.lookup('rizz').catch(e => e);
    expect(error).toBeInstanceOf(DictionaryError);
    expect(error.isTemporary).toBe(true);
    expect(error.retryAfterMs).toBe(7000);
  });

  it('treats other 4xx responses as permanent', () => {
    expect(new DictionaryError('bad', 400).isTemporary).toBe(false);
    expect(new DictionaryError('down', 503).isTemporary).toBe(true);
    expect(new DictionaryError('offline').isTemporary).toBe(true);
  });
});

describe('suggestions', () => {
  it('drops the query itself, duplicates and non-word titles', () => {
    expect(
      parseOpenSearch(
        [
          'serend',
          ['serend', 'serendipity', 'Serendipity', 'Serendib', 'w:foo/bar'],
        ],
        'serend',
      ),
    ).toEqual(['serendipity', 'Serendib']);
  });

  it('uses the fuzzy profile for "did you mean"', async () => {
    mockFetch({
      'w/api.php': {status: 200, body: ['serendipty', ['serendipity']]},
    });
    await expect(
      fetchSuggestions('serendipty', {fuzzy: true}),
    ).resolves.toEqual(['serendipity']);
    expect(fetchMock().mock.calls[0][0]).toContain('profile=fuzzy');
  });
});

describe('lookupWord', () => {
  const found = (name: string): DictionaryProvider => ({
    name,
    lookup: async word => ({
      entry: {word, meanings: []},
      attribution: {sourceName: name, licenseName: 'x', licenseUrl: 'y'},
    }),
  });
  const missing: DictionaryProvider = {
    name: 'missing',
    lookup: async () => null,
  };
  const broken: DictionaryProvider = {
    name: 'broken',
    lookup: async () => {
      throw new DictionaryError('down', 503);
    },
  };

  it('uses the first source that has the word', async () => {
    const result = await lookupWord('rizz', undefined, [missing, found('B')]);
    expect(result?.attribution.sourceName).toBe('B');
  });

  it('falls back when the first source is down', async () => {
    const result = await lookupWord('rizz', undefined, [broken, found('B')]);
    expect(result?.attribution.sourceName).toBe('B');
  });

  it('resolves to null only when every source says "not found"', async () => {
    await expect(
      lookupWord('qwxz', undefined, [missing, missing]),
    ).resolves.toBeNull();
  });

  it('throws when a source failed and none found the word', async () => {
    await expect(
      lookupWord('qwxz', undefined, [broken, missing]),
    ).rejects.toBeInstanceOf(DictionaryError);
  });

  it('goes to Wiktionary when the Free Dictionary API has no entry', async () => {
    mockFetch({
      dictionaryapi: {status: 404},
      'rest_v1/page/definition': {status: 200, body: wiktionaryPayload},
    });
    const result = await lookupWord('doomscrolling');
    expect(result?.attribution.sourceName).toBe('Wiktionary');
  });

  it('reports network failures as DictionaryError', async () => {
    mockFetch({
      dictionaryapi: new TypeError('Network request failed'),
      'rest_v1/page/definition': new TypeError('Network request failed'),
    });
    await expect(lookupWord('hello')).rejects.toThrow(
      'Could not reach the dictionary.',
    );
  });
});
