import { createCatalogClickHandler } from './actions.js';
import { renderCatalog } from './catalog.js';
import { items } from './data.js';
import { requireElement } from './dom.js';

const list = requireElement('#catalog-list');
const template = requireElement('#card-template');
const counter = requireElement('#favorites-count');

list.addEventListener('click', createCatalogClickHandler(counter));
renderCatalog(list, items, template);
