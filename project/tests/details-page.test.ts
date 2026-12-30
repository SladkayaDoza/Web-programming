import { beforeAll, expect, it, vi } from 'vitest';
import { requireElement } from '../src/dom.js';
import { openPage } from './pages.js';

beforeAll(async () => {
  window.history.replaceState(null, '', '/details.html?source=mock&delay=0&id=item-1');
  openPage('details');
  await import('../src/details-page.js');
  await import('../src/feedback.js');
});

it('показує товар, назву сторінки й форму відгуку', async () => {
  await vi.waitFor(() => {
    expect(document.title).toBe("Футбольний м'яч - SPRT");
  });
  expect(document.querySelector('#details-content h1')?.textContent).toBe("Футбольний м'яч");
  expect(requireElement('#feedback', HTMLElement).hidden).toBe(false);
});

it('перевіряє форму відгуку', () => {
  requireElement('#feedback-form', HTMLFormElement).requestSubmit();
  const errors = document.querySelectorAll('#feedback-form-summary li');
  expect([...errors].map(({ textContent }) => textContent.split(':')[0])).toEqual([
    "Ім'я",
    'Електронна пошта',
    'Оцінка',
    'Погоджуюся з правилами публікації відгуків',
  ]);
});

it('не показує помилку для правильного поля', () => {
  const field = requireElement('#feedback-email', HTMLInputElement);
  field.value = 'olena';
  field.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  expect(document.querySelector('#feedback-email-error')?.textContent).toContain('name@example');
  field.value = 'olena@example.com';
  field.dispatchEvent(new Event('input', { bubbles: true }));
  expect(document.querySelector('#feedback-email-error')?.textContent).toBe('');
});
