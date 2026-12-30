# Безпека клієнтської частини SPRT

## Джерела даних ззовні

| Джерело | Модуль | Перевірка | Де виводиться |
|---|---|---|---|
| Відповіді API: товари | `src/http-service.ts` | `isProduct`, `parsePageResponse` у `src/parse.ts` | картка, сторінка товару, таблиці, форма редагування |
| Відповіді API: відгуки | `src/http-service.ts` | `isReview` у `src/parse.ts` | список відгуків на сторінці товару |
| Адреса: `q`, `category`, `inStock`, `sort`, `page` | `src/catalog-query.ts` | `readCatalogQuery` з `isCategoryFilter` та `isSortKey` | поля фільтрів, запит до API, підсвічування |
| Адреса: `id` | `src/details-page.ts`, `src/admin-edit-page.ts` | API шукає товар, інакше "Позицію не знайдено" | не виводиться |
| Адреса: `notice` | `src/notice.ts` | `isNotice`, у тексті лише готові повідомлення | рядок стану |
| Адреса: `source`, `delay`, `failureRate` | `src/config.ts`, `src/mock-service.ts` | `readDataSource`, `readMockOptions` | не виводиться |
| Сховище: вибране, порівняння | `src/stored-set.ts` | `parseIds` | лічильник, стан кнопок, запити за `id` |
| Сховище: тема | `src/theme.ts` | `parseTheme` | атрибут `data-theme` |
| Форма товару | `src/form-data.ts` | правила HTML та `src/validators.ts` | після збереження ті самі місця, що й товари |
| Форма відгуку, пошук | `src/feedback.ts`, `src/filter-form.ts` | правила HTML та `src/validators.ts` | відгук не виводиться, пошук підсвічується |

## Місця виводу

| Місце | Модуль | Безпечний спосіб |
|---|---|---|
| Назва, опис, ціна, категорія | `card.ts`, `details.ts`, `admin-table.ts`, `compare-view.ts` | `textContent`, `append` з рядком |
| Підсвічений пошук | `highlight.ts` | елемент `mark` і текстові вузли |
| Відгуки | `details.ts` | `textContent` |
| Посилання на товар і форму редагування | `card.ts`, `compare-view.ts`, `admin-table.ts` | `setSafeHref` з `safe-url.ts` |
| Адреса фото | `image.ts` | `toSafeUrl`, інакше стандартне фото |
| Структуровані дані | `seo.ts` | `JSON.stringify` у `textContent` скрипту з типом `application/ld+json` |
| Заголовок і опис сторінки | `details-view.ts`, `seo.ts` | `document.title`, властивість `content` |
| Поля форм | `form-data.ts`, `filter-form.ts` | властивість `value` |

`toSafeUrl` пропускає лише `http:` і `https:`. Якщо адреса небезпечна, замість посилання залишається текст.

`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function` і рядків у `setTimeout` у `src` немає. Їх забороняють правила ESLint `no-restricted-syntax`, `no-eval` і `no-implied-eval`. У тестах `innerHTML` дозволено для сталої розмітки.

## Політика безпеки вмісту

Модуль `csp-plugin.ts` додає політику в кожну сторінку під час `npm run build`:

| Директива | Значення | Навіщо |
|---|---|---|
| `default-src` | `'self'` | усе інше, зокрема відео, лише з власного сайту |
| `script-src` | `'self'` і хеш скрипту теми | вставлені скрипти та обробники `on...` не виконуються |
| `style-src` | `'self'` | немає вбудованих стилів |
| `img-src` | `'self' data:` | немає чужих зображень |
| `font-src` | `'self'` | немає чужих шрифтів |
| `connect-src` | `'self' http://localhost:3000` | запити лише до сайту та локального API |
| `object-src` | `'none'` | немає вбудованих об'єктів |
| `base-uri` | `'self'` | не можна підмінити базову адресу |
| `form-action` | `'self'` | форми не надсилаються на інші сайти |

Хеш рахується автоматично з тексту, у якому `CRLF` замінено на `LF`, бо саме так його читає браузер. Під час розробки політики немає: Vite додає на сторінку власні вбудовані скрипти та стилі.

## Аудит Lighthouse

Lighthouse 13.9.1, `Ensure CSP is effective against XSS attacks`, локальна перевірка зібраної версії. Два зауваження середньої важливості:

| Зауваження | Рішення |
|---|---|
| Додати `'unsafe-inline'` для старих браузерів | не додано: сучасні браузери підтримують хеші, а старі з цим значенням виконували б будь-який вставлений скрипт |
| Перенести політику з `<meta>` у заголовок HTTP | неможливо: GitHub Pages не дозволяє задавати заголовки |

## Відомі обмеження

- Політика в `<meta>` не підтримує `frame-ancestors`, тому вбудовування сайту в чужу сторінку не заборонено.
- json-server зберігає будь-які дані без перевірки, тому їх перевіряє клієнт.
- Сторінка адміністрування навчальна, входу для неї немає.
- `localStorage` може прочитати будь-який скрипт сайту, тому секретів там немає.
