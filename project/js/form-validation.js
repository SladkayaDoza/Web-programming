import { getNativeMessage } from './messages.js';
export function validateField(field, rules, context) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    for (const rule of rules[field.name] ?? []) {
        const message = rule(field.value, { ...context, minLength: field.minLength });
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
function getErrorTarget(field) {
    return field.type === 'radio' ? field.closest('fieldset') : field;
}
function getErrorElement(field) {
    return field.closest('fieldset[role="radiogroup"], .form__row').querySelector('.form__error');
}
function hasShownError(field) {
    return getErrorTarget(field).getAttribute('aria-invalid') === 'true';
}
export function showFieldError(field, message) {
    getErrorElement(field).textContent = message;
    getErrorTarget(field).setAttribute('aria-invalid', 'true');
}
export function clearFieldError(field) {
    getErrorElement(field).textContent = '';
    getErrorTarget(field).removeAttribute('aria-invalid');
}
function updateFieldError(field, rules, context) {
    const message = validateField(field, rules, context);
    if (message === '') {
        clearFieldError(field);
    }
    else {
        showFieldError(field, message);
    }
    return message;
}
function getFields(form) {
    const names = new Set();
    return [...form.elements].filter((field) => {
        const isNew = field.willValidate && field.name !== '' && !names.has(field.name);
        names.add(field.name);
        return isNew;
    });
}
export function validateForm(form, rules, context) {
    return getFields(form)
        .map((field) => ({ field, message: updateFieldError(field, rules, context) }))
        .filter(({ message }) => message !== '');
}
function getFieldName(field) {
    const label = field.type === 'radio' ? field.closest('fieldset').querySelector('legend') : field.labels[0];
    return label.textContent;
}
export function renderErrorSummary(summary, errors) {
    const title = document.createElement('p');
    title.className = 'form__summary-title';
    title.textContent = `У формі є помилки: ${errors.length}`;
    const list = document.createElement('ul');
    list.append(...errors.map(({ field, message }) => {
        const link = document.createElement('a');
        link.className = 'form__summary-link';
        link.href = `#${field.id}`;
        link.textContent = `${getFieldName(field)}: ${message}`;
        const item = document.createElement('li');
        item.append(link);
        return item;
    }));
    summary.replaceChildren(title, list);
    summary.hidden = false;
    summary.focus();
}
export function clearErrors(form, summary) {
    getFields(form).forEach(clearFieldError);
    summary.hidden = true;
}
export function setupValidation(form, { rules, getContext, summary, dependencies = {}, onValid, onReset }) {
    const update = (field) => updateFieldError(field, rules, getContext());
    form.noValidate = true;
    form.addEventListener('input', ({ target }) => {
        if (target.willValidate && hasShownError(target)) {
            update(target);
        }
    });
    form.addEventListener('change', ({ target }) => {
        if (['radio', 'checkbox', 'select-one', 'file'].includes(target.type)) {
            update(target);
        }
        for (const name of dependencies[target.name] ?? []) {
            const dependent = form.elements[name];
            if (hasShownError(dependent)) {
                update(dependent);
            }
        }
    });
    form.addEventListener('focusout', ({ target, relatedTarget }) => {
        const isTextField = target.matches('textarea, input:not([type="radio"], [type="checkbox"], [type="file"])');
        if (isTextField && relatedTarget?.type !== 'submit' && relatedTarget?.type !== 'reset') {
            update(target);
        }
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateForm(form, rules, getContext());
        if (errors.length > 0) {
            renderErrorSummary(summary, errors);
            return;
        }
        summary.hidden = true;
        onValid(new FormData(form));
    });
    form.addEventListener('reset', (event) => {
        clearErrors(form, summary);
        onReset?.(event);
    });
}
//# sourceMappingURL=form-validation.js.map