import { readCatalogQuery } from './catalog-query.js';
import { requireElement } from './dom.js';
import { setFieldValue } from './form-fields.js';
import { readText } from './form-values.js';
import type { CatalogQuery } from './types/catalog-query.js';

export function readQueryFromForm(form: HTMLFormElement): CatalogQuery {
  const data = new FormData(form);
  const params = new URLSearchParams();
  for (const name of new Set(data.keys())) {
    params.set(name, readText(data, name));
  }
  return readCatalogQuery(params);
}

export function fillFilterForm(form: HTMLFormElement, query: CatalogQuery): void {
  setFieldValue(form, 'q', query.query);
  setFieldValue(form, 'category', query.category);
  setFieldValue(form, 'sort', query.sort);
  requireElement('[name="inStock"]', HTMLInputElement, form).checked = query.inStock;
}
