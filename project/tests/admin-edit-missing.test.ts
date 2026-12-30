import { expect, it, vi } from 'vitest';
import { openPage } from './pages.js';

it('для невідомого товару не показує форму', async () => {
  window.history.replaceState(null, '', '/admin-edit.html?source=mock&delay=0&id=x9');
  openPage('adminEdit');
  await import('../src/admin-edit-page.js');
  await vi.waitFor(() => {
    expect(document.querySelector('#edit-content h1')?.textContent).toBe('Позицію не знайдено');
  });
  expect(document.querySelector('#item-form')).toBeNull();
});
