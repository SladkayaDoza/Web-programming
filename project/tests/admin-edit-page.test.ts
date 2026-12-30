import { expect, it, vi } from 'vitest';
import { requireElement } from '../src/dom.js';
import { openPage } from './pages.js';

it('редагує товар і не надсилає запит без змін', async () => {
  window.history.replaceState(null, '', '/admin-edit.html?source=mock&delay=0&id=item-5');
  openPage('adminEdit');
  await import('../src/admin-edit-page.js');
  const form = requireElement('#item-form', HTMLFormElement);
  const status = requireElement('#item-form-status', HTMLElement);
  await vi.waitFor(() => {
    expect(requireElement('#edit-content', HTMLElement).hidden).toBe(false);
  });
  expect(requireElement('#edit-title', HTMLElement).textContent).toBe('Редагування: Скакалка');
  form.requestSubmit();
  expect(status.textContent).toBe('Змін немає');
  requireElement('#item-price', HTMLInputElement).value = '300';
  form.requestSubmit();
  await vi.waitFor(() => {
    expect(status.textContent).toBe('Зміни збережено');
  });
  form.requestSubmit();
  expect(status.textContent).toBe('Змін немає');
});
