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
