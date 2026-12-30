const MAX_STAGGER_INDEX = 8;

export function getStaggerIndex(index: number): number {
  return Math.min(index, MAX_STAGGER_INDEX);
}
