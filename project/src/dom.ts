export function requireElement<T extends Element>(
  selector: string,
  type: new () => T,
  root: ParentNode = document,
): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
  }
  return element;
}

export function requireClosest<T extends Element>(
  element: Element,
  selector: string,
  type: new () => T,
): T {
  const ancestor = element.closest(selector);
  if (!(ancestor instanceof type)) {
    throw new Error(`Не знайдено батьківський елемент ${selector} потрібного типу`);
  }
  return ancestor;
}
