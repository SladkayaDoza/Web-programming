import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  canUseViewTransitions,
  getStaggerIndex,
  setTransitionName,
  updateWithTransition,
} from '../src/motion.js';

function setEnvironment(isReduced: boolean, startViewTransition?: unknown): void {
  vi.stubGlobal('matchMedia', () => ({ matches: isReduced }));
  Object.defineProperty(document, 'startViewTransition', {
    value: startViewTransition,
    configurable: true,
  });
}

const startViewTransition = vi.fn((update: () => void) => {
  update();
  return { updateCallbackDone: Promise.resolve() };
});

afterEach(() => {
  startViewTransition.mockClear();
});

it('обмежує затримку появи', () => {
  expect([getStaggerIndex(0), getStaggerIndex(20)]).toEqual([0, 8]);
});

it('додає префікс до імені переходу', () => {
  const image = document.createElement('img');
  setTransitionName(image, '1f3a');
  expect(image.style.viewTransitionName).toBe('item-1f3a');
});

describe('updateWithTransition', () => {
  it.each([
    ['звичайний рух', false, startViewTransition, true],
    ['зменшений рух', true, startViewTransition, false],
    ['немає підтримки', false, undefined, false],
  ])('%s', async (_label, isReduced, transition, isUsed) => {
    setEnvironment(isReduced, transition);
    const update = vi.fn();
    expect(canUseViewTransitions()).toBe(isUsed);
    await updateWithTransition(update);
    expect(update).toHaveBeenCalledOnce();
    expect(startViewTransition).toHaveBeenCalledTimes(isUsed ? 1 : 0);
  });
});
