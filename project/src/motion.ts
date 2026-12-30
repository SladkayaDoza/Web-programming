const MAX_STAGGER_INDEX = 8;

export function getStaggerIndex(index: number): number {
  return Math.min(index, MAX_STAGGER_INDEX);
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function canUseViewTransitions(): boolean {
  return typeof document.startViewTransition === 'function' && !prefersReducedMotion();
}

export async function updateWithTransition(update: () => void): Promise<void> {
  if (!canUseViewTransitions()) {
    update();
    return;
  }
  await document.startViewTransition(update).updateCallbackDone;
}

export function setTransitionName(image: HTMLImageElement, id: string): void {
  image.style.viewTransitionName = `item-${CSS.escape(id)}`;
}
