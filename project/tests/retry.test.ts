// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { delay } from '../src/delay.js';
import { HttpError, NetworkError, NotFoundError, ParseError } from '../src/errors.js';
import { createLatestRequest, withTimeout } from '../src/latest-request.js';
import { describeError, toPageState } from '../src/load-state.js';
import { backoffDelay, isRetryable, retry } from '../src/retry.js';
import { captureError } from './helpers.js';

const timeout = new DOMException('Час вийшов', 'TimeoutError');

afterEach(() => {
  vi.useRealTimers();
});

describe('isRetryable', () => {
  it.each<[string, unknown, boolean]>([
    ['немає мережі', new NetworkError(), true],
    ['тайм-аут', timeout, true],
    ['503', new HttpError(503, '/items'), true],
    ['429', new HttpError(429, '/items'), true],
    ['400', new HttpError(400, '/items'), false],
    ['некоректне тіло', new ParseError(), false],
  ])('%s: %s', (_label, error, expected) => {
    expect(isRetryable(error)).toBe(expected);
  });

  it('не повторює скасований запит', () => {
    expect(isRetryable(new NetworkError(), AbortSignal.abort())).toBe(false);
  });
});

describe('паузи', () => {
  it.each([
    [1, 0, 250],
    [1, 1, 500],
    [2, 1, 1000],
  ])('спроба %d, випадкове %d: %d мс', (attempt, random, expected) => {
    expect(backoffDelay(attempt, 500, () => random)).toBe(expected);
  });

  it('скасування перериває паузу', async () => {
    const controller = new AbortController();
    const operation = vi.fn(() => Promise.reject(new NetworkError()));
    const waiting = captureError(
      retry(operation, { attempts: 3, baseDelayMs: 5000, signal: controller.signal }),
    );
    await Promise.resolve();
    controller.abort();
    expect(await waiting).toHaveProperty('name', 'AbortError');
    expect(operation).toHaveBeenCalledOnce();
  });
});

describe('delay і сигнали', () => {
  it('чекає вказаний час', async () => {
    vi.useFakeTimers();
    const done = vi.fn();
    const waiting = delay(500).then(done);
    await vi.advanceTimersByTimeAsync(499);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await waiting;
    expect(done).toHaveBeenCalledOnce();
  });

  it('відхиляється одразу для скасованого сигналу', async () => {
    expect(await captureError(delay(5, AbortSignal.abort()))).toHaveProperty('name', 'AbortError');
  });

  it('новий запит скасовує попередній', () => {
    const nextSignal = createLatestRequest();
    const first = nextSignal();
    const second = nextSignal();
    expect([first.aborted, second.aborted]).toEqual([true, false]);
  });

  it('withTimeout перериває довгий запит', async () => {
    const signal = withTimeout(new AbortController().signal, 10);
    expect(await captureError(delay(1000, signal))).toHaveProperty('name', 'TimeoutError');
  });
});

describe('describeError', () => {
  it.each<[string, unknown, string, boolean]>([
    ['товар не знайдено', new NotFoundError('x9'), 'Позицію не знайдено', false],
    ['немає мережі', new NetworkError(), "Немає з'єднання", true],
    ['тайм-аут', timeout, 'Сервер не відповідає', true],
    ['503', new HttpError(503, '/items'), 'тимчасово недоступний', true],
    ['некоректне тіло', new ParseError(), 'некоректні дані', false],
    ['інша помилка', new Error('x'), 'Не вдалося', true],
  ])('%s', (_label, error, message, canRetry) => {
    const info = describeError(error);
    expect(info.message).toContain(message);
    expect(info.canRetry).toBe(canRetry);
  });
});

it('порожня сторінка має стан empty', () => {
  expect(toPageState({ data: [], page: 1, pages: 1, total: 0 }).status).toBe('empty');
  expect(toPageState({ data: ['a'], page: 1, pages: 1, total: 1 }).status).toBe('success');
});
