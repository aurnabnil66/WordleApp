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
