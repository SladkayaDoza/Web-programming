import { REQUEST_TIMEOUT_MS } from './config.js';
import { loadDetails } from './details-loader.js';
import { renderDetails, renderTemplate } from './details.js';
import { NotFoundError } from './errors.js';
import { describeError } from './load-state.js';
import { READ_RETRY, retry } from './retry.js';
import { showProductJsonLd, updatePageMeta } from './seo.js';
function setPageTitle({ breadcrumb }, title) {
    document.title = `${title} - SPRT`;
    breadcrumb.textContent = title;
}
export function renderDetailsState(view, state) {
    const { container, templates } = view;
    container.setAttribute('aria-busy', String(state.status === 'loading'));
    view.status.textContent = state.status === 'loading' ? 'Завантаження...' : '';
    view.feedback.hidden = state.status !== 'success';
    view.error.hidden = state.status !== 'error';
    switch (state.status) {
        case 'loading':
            renderTemplate(container, templates.skeleton);
            break;
        case 'success':
            setPageTitle(view, state.data.item.title);
            updatePageMeta(state.data.item);
            showProductJsonLd(state.data.item);
            renderDetails(container, state.data, templates);
            break;
        case 'empty':
            setPageTitle(view, 'Позицію не знайдено');
            renderTemplate(container, templates.notFound);
            break;
        case 'error':
            setPageTitle(view, 'Помилка завантаження');
            container.replaceChildren();
            view.errorText.textContent = state.message;
            view.retryButton.hidden = !state.canRetry;
            break;
        default: {
            const unreachable = state;
            throw new Error(`Невідомий стан ${String(unreachable)}`);
        }
    }
}
export async function showDetailsPage(service, view, id) {
    if (id === null) {
        renderDetailsState(view, { status: 'empty' });
        return;
    }
    const startedAt = performance.now();
    renderDetailsState(view, { status: 'loading' });
    try {
        const data = await retry(() => loadDetails(service, id, AbortSignal.timeout(REQUEST_TIMEOUT_MS)), READ_RETRY);
        renderDetailsState(view, { status: 'success', data });
        document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
        console.info(`Сторінку товару завантажено за ${Math.round(performance.now() - startedAt)} мс`);
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            renderDetailsState(view, { status: 'empty' });
            return;
        }
        renderDetailsState(view, { status: 'error', ...describeError(error) });
        console.error(error);
    }
}
//# sourceMappingURL=details-view.js.map