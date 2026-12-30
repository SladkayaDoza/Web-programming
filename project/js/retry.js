import { delay } from './delay.js';
import { HttpError, isTimeoutError, NetworkError } from './errors.js';
export const READ_RETRY = { attempts: 3, baseDelayMs: 500 };
export function isRetryable(error, signal) {
    if (signal?.aborted) {
        return false;
    }
    if (error instanceof HttpError) {
        return error.status >= 500 || error.status === 429;
    }
    return error instanceof NetworkError || isTimeoutError(error);
}
export function backoffDelay(attempt, baseDelayMs, random = Math.random) {
    const exponential = baseDelayMs * 2 ** (attempt - 1);
    return Math.round(exponential / 2 + random() * (exponential / 2));
}
export async function retry(operation, options) {
    for (let attempt = 1;; attempt += 1) {
        try {
            return await operation();
        }
        catch (error) {
            if (attempt >= options.attempts || !isRetryable(error, options.signal)) {
                throw error;
            }
            await delay(backoffDelay(attempt, options.baseDelayMs, options.random), options.signal);
        }
    }
}
//# sourceMappingURL=retry.js.map