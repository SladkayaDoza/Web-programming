import { HttpError, isTimeoutError, NetworkError, NotFoundError, ParseError } from './errors.js';
import type { Page } from './types/catalog-query.js';

export interface ErrorInfo {
  message: string;
  canRetry: boolean;
}

export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'empty' }
  | ({ status: 'error' } & ErrorInfo);

export function toPageState<T>(page: Page<T>): LoadState<Page<T>> {
  return page.total === 0 ? { status: 'empty' } : { status: 'success', data: page };
}

export function describeError(error: unknown): ErrorInfo {
  if (error instanceof NotFoundError) {
    return { message: 'Позицію не знайдено', canRetry: false };
  }
  if (error instanceof NetworkError) {
    return { message: "Немає з'єднання із сервером. Перевірте мережу.", canRetry: true };
  }
  if (isTimeoutError(error)) {
    return { message: 'Сервер не відповідає.', canRetry: true };
  }
  if (error instanceof HttpError && error.status >= 500) {
    return { message: 'Сервер тимчасово недоступний.', canRetry: true };
  }
  if (error instanceof ParseError) {
    return { message: 'Сервер повернув некоректні дані.', canRetry: false };
  }
  return { message: 'Не вдалося завантажити дані.', canRetry: true };
}
