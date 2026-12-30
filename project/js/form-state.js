import { describeError } from './load-state.js';
export function setPending(form, isPending) {
    form.setAttribute('aria-busy', String(isPending));
    for (const element of form.elements) {
        if (element instanceof HTMLButtonElement) {
            element.disabled = isPending;
        }
    }
}
export async function runFormAction(form, status, pendingText, action) {
    setPending(form, true);
    status.textContent = pendingText;
    try {
        status.textContent = await action();
    }
    catch (error) {
        status.textContent = describeError(error).message;
        console.error(error);
    }
    finally {
        setPending(form, false);
        status.focus();
    }
}
//# sourceMappingURL=form-state.js.map