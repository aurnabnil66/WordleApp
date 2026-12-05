import {
  DictionaryError,
  fetchWordEntry,
  toWordEntry,
} from '../src/features/dictionary/api';

const apiPayload = [
  {
    word: 'serendipity',
    phonetic: '/ˌsɛɹ.ənˈdɪp.ɪ.ti/',
    phonetics: [{text: '/ˌsɛɹ.ənˈdɪp.ɪ.ti/', audio: ''}],
    license: {name: 'CC BY-SA 3.0'},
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

const mockFetch = (response: Partial<Response> | Error) => {
  globalThis.fetch = jest.fn(() =>
    response instanceof Error
      ? Promise.reject(response)
      : Promise.resolve(response as Response),
  ) as jest.Mock;
};

describe('toWordEntry', () => {
  it('keeps only the fields the app uses', () => {
    expect(toWordEntry(apiPayload[0])).toEqual({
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
});

describe('fetchWordEntry', () => {
  it('returns the parsed entry', async () => {
    mockFetch({ok: true, status: 200, json: () => Promise.resolve(apiPayload)});
    await expect(fetchWordEntry('serendipity')).resolves.toMatchObject({
      word: 'serendipity',
    });
  });

  it('encodes the word in the URL', async () => {
    mockFetch({ok: true, status: 200, json: () => Promise.resolve(apiPayload)});
    await fetchWordEntry('ice cream');
    expect((globalThis.fetch as jest.Mock).mock.calls[0][0]).toContain(
      'ice%20cream',
    );
  });

  it('resolves to null when the word is not in the dictionary', async () => {
    mockFetch({ok: false, status: 404});
    await expect(fetchWordEntry('qwxz')).resolves.toBeNull();
  });

  it('throws on server errors instead of reporting "not found"', async () => {
    mockFetch({ok: false, status: 503});
    await expect(fetchWordEntry('hello')).rejects.toBeInstanceOf(
      DictionaryError,
    );
  });

  it('throws on network failures', async () => {
    mockFetch(new TypeError('Network request failed'));
    await expect(fetchWordEntry('hello')).rejects.toThrow(
      'Could not reach the dictionary.',
    );
  });
});
