export function normalize(text) {
  return text.trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(item, needle) {
  return normalize(item.title).includes(needle) || normalize(item.description).includes(needle);
}

export function filterByQuery(items, query) {
  const needle = normalize(query);
  return items.filter((item) => matchesQuery(item, needle));
}

export function filterByCategory(items, category) {
  return items.filter((item) => category === 'all' || item.category === category);
}

export function filterByStock(items, onlyInStock) {
  return items.filter((item) => !onlyInStock || item.inStock);
}

export function findById(items, id) {
  return items.find((item) => item.id === id);
}

const collator = new Intl.Collator('uk-UA');

export function compareByTitle(a, b) {
  return collator.compare(a.title, b.title);
}

export function compareByPriceAsc(a, b) {
  return a.price - b.price;
}

export function compareByDateDesc(a, b) {
  return b.addedAt.localeCompare(a.addedAt);
}

const COMPARATORS = {
  'title-asc': compareByTitle,
  'price-asc': compareByPriceAsc,
  'price-desc': (a, b) => compareByPriceAsc(b, a),
  'date-desc': compareByDateDesc,
};

export const SORT_KEYS = Object.keys(COMPARATORS);

export function getComparator(sortKey) {
  return COMPARATORS[sortKey] ?? compareByTitle;
}

export function applyFilters(items, state) {
  const found = filterByQuery(items, state.query);
  const inCategory = filterByCategory(found, state.category);
  return filterByStock(inCategory, state.inStock).toSorted(getComparator(state.sort));
}
