import adminEditHtml from '../admin-edit.html?raw';
import adminHtml from '../admin.html?raw';
import detailsHtml from '../details.html?raw';
import indexHtml from '../index.html?raw';
import headerHtml from '../partials/site-header.html?raw';

const PAGES = {
  admin: adminHtml,
  adminEdit: adminEditHtml,
  details: detailsHtml,
  index: indexHtml,
};

export function openPage(name: keyof typeof PAGES): void {
  document.documentElement.innerHTML = PAGES[name].replace(
    '<!-- include: site-header.html -->',
    headerHtml,
  );
}
