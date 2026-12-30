import { renderCatalog } from './catalog.js';
import { items } from './data.js';
import { requireElement } from './dom.js';

const list = requireElement('#catalog-list');
const template = requireElement('#card-template');

renderCatalog(list, items, template);
