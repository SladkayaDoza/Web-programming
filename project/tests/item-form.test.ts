import { beforeEach, expect, it, vi } from 'vitest';
import { items } from '../src/data.js';
import { requireElement } from '../src/dom.js';
import { fillForm } from '../src/form-data.js';
import { runFormAction } from '../src/form-state.js';
import { setupItemForm } from '../src/item-form.js';
import type { NewProduct } from '../src/types/product.js';
import { NEW_ITEM } from './helpers.js';
import { openPage } from './pages.js';

const onSubmit = vi.fn<(item: NewProduct) => void>();
let form: HTMLFormElement;

beforeEach(() => {
  onSubmit.mockClear();
  openPage('admin');
  form = requireElement('#item-form', HTMLFormElement);
  setupItemForm(form, { getItems: () => items, onSubmit });
});

it('показує список помилок порожньої форми', () => {
  form.requestSubmit();
  const summary = requireElement('#item-form-summary', HTMLElement);
  expect(summary.hidden).toBe(false);
  expect(summary.querySelectorAll('li')).toHaveLength(6);
  expect(onSubmit).not.toHaveBeenCalled();
});

it('передає коректний товар', () => {
  fillForm(form, { id: 'a1b2', ...NEW_ITEM });
  form.requestSubmit();
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith(NEW_ITEM);
});

it('не приймає назву, яка вже є', () => {
  fillForm(form, { id: 'a1b2', ...NEW_ITEM, title: 'Скакалка' });
  form.requestSubmit();
  expect(onSubmit).not.toHaveBeenCalled();
  expect(requireElement('#item-title-error', HTMLElement).textContent).toContain('вже є');
});

it('вимикає кнопки лише на час запиту', async () => {
  const status = requireElement('#item-form-status', HTMLElement);
  const button = requireElement('[type="submit"]', HTMLButtonElement, form);
  const action = runFormAction(form, status, 'Збереження...', () => Promise.resolve('Готово'));
  expect([button.disabled, status.textContent]).toEqual([true, 'Збереження...']);
  await action;
  expect([button.disabled, status.textContent]).toEqual([false, 'Готово']);
});

it('після помилки показує повідомлення й вмикає кнопки', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const status = requireElement('#item-form-status', HTMLElement);
  await runFormAction(form, status, '...', () => Promise.reject(new Error('Збій')));
  expect(status.textContent).toBe('Не вдалося завантажити дані.');
  expect(form.getAttribute('aria-busy')).toBe('false');
  log.mockRestore();
});
