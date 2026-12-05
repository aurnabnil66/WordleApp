import Constants from 'expo-constants';

export class DictionaryError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    /** From a Retry-After header, when the server sent one. */
    readonly retryAfterMs?: number,
  ) {
    super(message);
    this.name = 'DictionaryError';
  }

  /** Network failures, rate limiting (429) and server errors may pass. */
  get isTemporary(): boolean {
    return (
      this.status === undefined || this.status === 429 || this.status >= 500
    );
  }
}

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(value);
  return Number.isNaN(date) ? undefined : Math.max(0, date - Date.now());
}

const isAbortError = (error: unknown) =>
  (error as Error | null)?.name === 'AbortError';

/**
 * fetch() that turns network failures into DictionaryError. Abort errors are
 * passed through so TanStack Query can cancel cleanly.
 */
export async function request(
  url: string,
  init?: RequestInit,
): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new DictionaryError('Could not reach the dictionary.');
  }
}

export function assertOk(response: Response, source: string) {
  if (!response.ok) {
    throw new DictionaryError(
      `${source} request failed (${response.status}).`,
      response.status,
      parseRetryAfter(response.headers?.get?.('Retry-After') ?? null),
    );
  }
}

// Wikimedia requires every API client to identify itself, ideally with
// contact details (https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy).
// Set EXPO_PUBLIC_WIKIMEDIA_CONTACT to an email address or project URL.
const appVersion = Constants.expoConfig?.version ?? '1.0.0';
const contact = process.env.EXPO_PUBLIC_WIKIMEDIA_CONTACT;
export const APP_USER_AGENT = `WordleApp/${appVersion} (${
  contact ? `${contact}; ` : ''
}non-commercial dictionary app)`;

export const wikimediaHeaders: Record<string, string> = {
  'User-Agent': APP_USER_AGENT,
  'Api-User-Agent': APP_USER_AGENT,
};
