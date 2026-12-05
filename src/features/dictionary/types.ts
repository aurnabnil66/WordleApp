export interface Definition {
  definition: string;
  example?: string;
}

export interface Meaning {
  partOfSpeech: string;
  definitions: Definition[];
}

// The parts of a dictionary entry the app shows and saves.
export interface WordEntry {
  word: string;
  phonetic?: string;
  meanings: Meaning[];
}

/** Credit shown under a definition, as the source's license requires. */
export interface Attribution {
  sourceName: string;
  licenseName: string;
  licenseUrl: string;
  /** Link back to the page the definition came from. */
  pageUrl?: string;
}

export interface LookupResult {
  entry: WordEntry;
  attribution: Attribution;
}

export interface DictionaryProvider {
  name: string;
  /** Resolves to null when the source has no entry for the word. */
  lookup: (word: string, signal?: AbortSignal) => Promise<LookupResult | null>;
}
