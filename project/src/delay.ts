function toError(reason: unknown): Error {
  return reason instanceof Error ? reason : new Error(String(reason));
}

export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(toError(signal.reason));
      return;
    }
    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort);
      resolve();
    }, ms);
    function handleAbort(): void {
      clearTimeout(timerId);
      reject(toError(signal?.reason));
    }
    signal?.addEventListener('abort', handleAbort, { once: true });
  });
}
