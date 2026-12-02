# Портфоліо Аліси (Xiao) — UI/UX Designer

Сайт-портфоліо UI/UX-дизайнерки для продуктових команд: мобільні застосунки й веб-продукти для бізнесу, з фокусом на зрозумілу логіку й акуратну передачу в розробку.

Стиль — **creepy cute** у вигляді ретро-ОС: «робочий стіл» Windows 98, піксельні вікна й маскот — рожевий заєць із третім оком, що стежить за курсором, кліпає й засинає.

- **Сайт:** https://portfolio-demo-gilt-three.vercel.app
- **Storybook (дизайн-система):** https://portfolio-demo-gilt-three.vercel.app/storybook/

## Що на сайті зараз

Перший екран — «робочий стіл» ретро-ОС (на великих екранах — масштабований «стіл» старого макета, на телефоні й планшеті — ті самі вікна колонкою):

- **info.exe** — позиціонування в піксельній хмаринці, маскот і папки трьох кейсів (LorryDesk, Folio, VSL); кнопки About me / My projects / Contacts;
- **Alisa.exe — Properties** — вікно «Про мене» з кнопки About me: інструменти, піксельний аватар, коротка анкета й абзац про себе;
- **вікна проєктів** — відкриваються з папок або всі разом з «My projects», з анімацією Windows 98; на телефоні й планшеті — по одному, поверх затемненого екрана, а «My projects» відкриває вікно-провідник `C:\Alisa\projects` з трьома папками;
- **cmd.exe** — контакт для рекрутера: формат роботи, статус, пошта;
- **стос вікон Error** — «Fatal error: designer not hired yet.»: закриваються по одному, а на останньому заєць сміється.

Повний план сайту (сторінки, блоки, стиль) — у [PLAN.md](PLAN.md).

## Стек

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com) — усі значення з токенів у `@theme`
- [Storybook 10](https://storybook.js.org) (`@storybook/nextjs-vite`, аддони Docs і Accessibility)
- [Vercel](https://vercel.com) — кожен пуш у `main` публікує сайт разом зі Storybook

## Дизайн-система

Єдине джерело значень — блок `@theme` у [`src/app/globals.css`](src/app/globals.css). Стандартну палітру, шкалу тексту, шрифти й радіуси Tailwind скинуто, тож на сайті працюють лише токени системи. Наочно всі токени — на сторінці **Foundations / Tokens** у Storybook.

| Група | Токени |
| --- | --- |
| Кольори (8) | `canvas` (фон), `surface` (вікна, картки), `line` (декоративні рамки), `accent` (заголовки вікон, фокус), `on-accent` (текст на акценті), `ink` (основний текст), `ink-muted` (другорядний текст), `danger` (помилка) |
| Шрифти | `font-pixel` — Pixelify Sans, `font-sans` — Space Grotesk, `font-mono` — IBM Plex Mono, `font-terminal` — VT323 |
| Розміри тексту | `text-caption`, `text-body`, `text-lead`, `text-heading`, `text-display` (кожен разом із висотою рядка, трекінгом і жирністю) |
| Відступи | пʼять кроків у компонентах: класи з числами 2, 3, 4, 6, 8; на рівні сторінки — `section`, `max-w-content` |
| Радіуси | `rounded-control`, `rounded-card` (обидва нульові — у ретро-ОС кути прямі) |
| Пропорції | `aspect-cover` (обкладинка кейса), `aspect-portrait` (портрет) |
| Тіні | `drop-shadow-window`, `shadow-bevel`, `shadow-bevel-pressed` (фаска кнопки Win98) |
| Анімації | `animate-caret`, `animate-bob`, `animate-breathe`, `animate-z-float`, `animate-blink`, `animate-laugh-peek`, `animate-laugh-bounce`, `animate-window-open`, `animate-window-close` — піксельні кроки, вимикаються при «зменшеному русі» |

Контраст основних пар перевірено за WCAG: основний і другорядний текст на фоні, текст на акценті й колір помилки проходять 4,5:1.

### Компоненти

Кожен компонент лежить у `src/components/<Назва>/` разом з історією для Storybook: одна історія з панеллю Controls і сторінка Docs (опис, параметри, стани, токени, коли використовувати, як брати в код).

| Компонент | Що це |
| --- | --- |
| Button | піксельна кнопка Win98: hover, натискання, фокус, недоступна (`aria-disabled` з поясненням) |
| Window | рамка вікна ретро-ОС з заголовком і кнопками керування |
| ProjectWindow | картка кейса у вікні; hover і фокус — рамка `accent` |
| ErrorWindow | жартівливе вікно «Error» з кнопкою до контакту |
| Terminal | вікно cmd.exe з контактом |
| SpeechBubble | піксельна хмаринка з реплікою |
| WatchingBunny | маскот: стежить за курсором, кліпає, засинає |
| DesktopIcon | іконка-папка, навігація по кейсах |
| AboutWindow | вікно «Про мене» у стилі вікна властивостей Win98 |
| TextField | поле форми: мітка, підказка, помилка (`danger` + іконка «!») |
| ErrorSummary | зведення помилок над формою з посиланнями на поля |
| ChatMascot | зверушка чату в чотирьох настроях |
| ChatWindow | вікно chat.exe: форма заявки як переписка |
| Hero | перший екран, збирає всі компоненти |

## Запуск локально

Потрібен Node.js 20 або новіший.

```bash
npm install
npm run dev          # сайт: http://localhost:3000
npm run storybook    # Storybook: http://localhost:6006
npm run build        # збірка Storybook у public/storybook + збірка сайту
npm run lint
```

## Структура

```
src/
  app/            globals.css (токени), fonts.ts (шрифти), layout.tsx, page.tsx
  components/     компоненти + *.stories.tsx
  assets/         картинки компонентів (піксель-арт), імпортуються в код
  Tokens.mdx      сторінка «Токени» у Storybook
.storybook/       налаштування Storybook (Tailwind, шрифти, токени)
.claude/          скіли storybook і vercel, правила дозволів для Claude Code
CLAUDE.md         правила проєкту: токени, компоненти, робота з Git
PLAN.md           план сайту
```

## Як вести проєкт

- Уся робота — в гілці `main`; пуш у `main` одразу публікує сайт на Vercel, тож перед пушем зміни перевіряються локально.
- Нові елементи збираються лише з токенів і наявних компонентів; новий компонент отримує історію й Docs у Storybook.
- Правила для людей і для Claude Code — у [CLAUDE.md](CLAUDE.md).
