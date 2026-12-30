import { delay } from './delay.js';
import { HttpError, isTimeoutError, NetworkError } from './errors.js';

export interface RetryOptions {
  attempts: number;
  baseDelayMs: number;
  signal?: AbortSignal;
  random?: () => number;
}

export const READ_RETRY: RetryOptions = { attempts: 3, baseDelayMs: 500 };

export function isRetryable(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) {
    return false;
  }
  if (error instanceof HttpError) {
    return error.status >= 500 || error.status === 429;
  }
  return error instanceof NetworkError || isTimeoutError(error);
}

export function backoffDelay(
  attempt: number,
  baseDelayMs: number,
  random: () => number = Math.random,
): number {
  const exponential = baseDelayMs * 2 ** (attempt - 1);
  return Math.round(exponential / 2 + random() * (exponential / 2));
}

export async function retry<T>(operation: () => Promise<T>, options: RetryOptions): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= options.attempts || !isRetryable(error, options.signal)) {
        throw error;
      }
      await delay(backoffDelay(attempt, options.baseDelayMs, options.random), options.signal);
    }
  }
}
