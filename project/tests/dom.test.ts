import { expect, it } from 'vitest';
import { requireClosest, requireElement } from '../src/dom.js';

it('повертає елемент потрібного типу', () => {
  document.body.innerHTML = '<ul id="list"><li><b>1</b></li></ul>';
  const list = requireElement('#list', HTMLUListElement);
  expect(list.children).toHaveLength(1);
  expect(requireClosest(requireElement('b', HTMLElement), 'ul', HTMLUListElement)).toBe(list);
});

it('кидає зрозумілу помилку, якщо елемента немає або тип інший', () => {
  document.body.innerHTML = '<p id="text"><b></b></p>';
  expect(() => requireElement('#no', HTMLElement)).toThrow('#no');
  expect(() => requireElement('#text', HTMLUListElement)).toThrow('#text');
  expect(() => requireClosest(requireElement('b', HTMLElement), 'ul', HTMLElement)).toThrow('ul');
});
