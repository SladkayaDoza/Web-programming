import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { debounce } from '../src/debounce.js';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

it('викликає функцію один раз з останнім значенням', () => {
  const callback = vi.fn();
  const search = debounce(callback, 250);
  search('г');
  vi.advanceTimersByTime(200);
  search('ги');
  vi.advanceTimersByTime(249);
  expect(callback).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(callback).toHaveBeenCalledExactlyOnceWith('ги');
});
