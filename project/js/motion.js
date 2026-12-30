const MAX_STAGGER_INDEX = 8;
export function getStaggerIndex(index) {
    return Math.min(index, MAX_STAGGER_INDEX);
}
export function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
export function canUseViewTransitions() {
    return typeof document.startViewTransition === 'function' && !prefersReducedMotion();
}
export async function updateWithTransition(update) {
    if (!canUseViewTransitions()) {
        update();
        return;
    }
    await document.startViewTransition(update).updateCallbackDone;
}
export function setTransitionName(image, id) {
    image.style.viewTransitionName = `item-${CSS.escape(id)}`;
}
//# sourceMappingURL=motion.js.map