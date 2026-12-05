import {
  fromFirestoreDoc,
  toFirestoreData,
  wordKey,
} from '../src/features/savedWords/firestoreMapping';
import {authErrorMessage} from '../src/utils/authErrors';

describe('wordKey', () => {
  it('lower-cases and trims', () => {
    expect(wordKey('  Hello ')).toBe('hello');
  });
});

describe('fromFirestoreDoc', () => {
  it('reads documents saved by the old app (full API payload)', () => {
    const row = fromFirestoreDoc('u1', {
      word: 'Serendipity',
      phonetic: '/x/',
      phonetics: [{text: '/x/'}],
      sourceUrls: ['https://example.com'],
      meanings: [{partOfSpeech: 'noun', definitions: [{definition: 'Luck.'}]}],
      createdAt: {toMillis: () => 1_700_000_000_000},
    });
    expect(row).toEqual({
      userId: 'u1',
      word: 'serendipity',
      phonetic: '/x/',
      meanings: [{partOfSpeech: 'noun', definitions: [{definition: 'Luck.'}]}],
      createdAt: new Date(1_700_000_000_000),
    });
  });

  it('handles a missing timestamp and phonetic', () => {
    const row = fromFirestoreDoc('u1', {word: 'hi', meanings: []});
    expect(row?.phonetic).toBeNull();
    expect(row?.createdAt).toEqual(new Date(0));
  });

  it('skips unusable documents', () => {
    expect(fromFirestoreDoc('u1', {meanings: []})).toBeNull();
  });
});

describe('toFirestoreData', () => {
  it('omits an empty phonetic', () => {
    expect(toFirestoreData({word: 'hi', meanings: []})).toEqual({
      word: 'hi',
      meanings: [],
    });
  });
});

describe('authErrorMessage', () => {
  it('maps known Firebase codes', () => {
    expect(authErrorMessage({code: 'auth/invalid-credential'})).toBe(
      'Incorrect email or password.',
    );
  });

  it('falls back to a generic message', () => {
    expect(authErrorMessage(new Error('boom'))).toBe(
      'Something went wrong. Please try again.',
    );
  });
});
