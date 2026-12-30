export function readText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

export function readFile(data: FormData, name: string): File | null {
  const value = data.get(name);
  return value instanceof File && value.name !== '' ? value : null;
}

export function parseOptionalNumber(text: string): number | null {
  const number = Number(text);
  return text.trim() === '' || Number.isNaN(number) ? null : number;
}
