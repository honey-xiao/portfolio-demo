@AGENTS.md

# Портфоліо Аліси (Xiao)

## Стек

- Next.js (App Router)
- TypeScript
- Tailwind CSS (v4, токени в блоці `@theme` у `src/app/globals.css`)
- Storybook 10 (`@storybook/nextjs-vite`, аддони docs і a11y); збирається разом із сайтом у `public/storybook`
- Keystatic — адмінка кейсів на `/keystatic`: на живому сайті — GitHub-режим (вхід через GitHub, Save = коміт у `main`), з `npm run dev` — локальний

## Робота з Git

- Уся робота йде в гілці `main`.
- Нових гілок не створюй, поки я прямо не попрошу.
- Пуш у `main` публікує сайт, тому перед кожним пушем питай мене.

## Токени

Єдине джерело значень — блок `@theme` у `src/app/globals.css`. Стандартну палітру, шкалу тексту, шрифти й радіуси Tailwind скинуто: класи на кшталт `text-white`, `bg-black`, `text-sm`, `rounded-lg` мовчки не працюють. Палітра світла, з першого екрана старого макета (portfolio-test).

- **Кольори (8):**
  - `canvas` — фон сторінки, заливка кнопки;
  - `surface` — тіло вікон, картки;
  - `line` — декоративна: рамки вікон, розділювачі, світлий екран info.exe, світла фаска кнопки, текст терміналу;
  - `accent` — смуги заголовків вікон, контур фокусу, контур хмаринки, темна фаска;
  - `on-accent` — текст на `accent`;
  - `ink` — основний текст, фон терміналу, темна фаска;
  - `ink-muted` — другорядний текст, недоступна кнопка, межа поля форми;
  - `danger` — текст помилки й межа поля з помилкою.
- **Типографіка:**
  - шрифти: `font-pixel` (Pixelify Sans: заголовки вікон, «Portfolio»), `font-sans` (Space Grotesk: увесь читабельний текст), `font-mono` (IBM Plex Mono: підписи, шляхи), `font-terminal` (VT323: заголовок терміналу і заголовки внутрішніх сторінок у вигляді рядка cmd); підключені в `src/app/fonts.ts`;
  - розміри: `text-caption`, `text-body`, `text-lead`, `text-heading`, `text-title` (заголовок внутрішньої сторінки: «Контакти», «Про мене»; гнучкий 40→56px), `text-display`; висота рядка, трекінг і жирність задані парами в `@theme`; `text-display` гнучкий (на телефоні менший, на «столі» повний);
  - JetBrains Mono — декоративний, не токен: лише рядки терміналу через `jetbrainsMono.className`.
- **Відступи:** у компонентах лише пʼять кроків 8, 12, 16, 24, 32 px → числа 2, 3, 4, 6, 8 у класах (`p-3`, `gap-6`).
- **Розкладка сторінки (тільки на рівні сторінки, не в компонентах):** `section` (`py-section`, `gap-section`), `max-w-content`.
- **Радіуси:** `rounded-control` (кнопки, поля), `rounded-card` (картки, вікна) — обидва 0, кути прямі.
- **Пропорції картинок:** `aspect-cover` (обкладинка кейса), `aspect-portrait` (портрет, аватар).
- **Тіні:** `drop-shadow-window` (вікна), `shadow-bevel` і `shadow-bevel-pressed` (фаска кнопки з `line`, `ink`, `accent`).
- **Анімації (піксельні кроки):** `animate-caret`, `animate-bob`, `animate-breathe`, `animate-z-float`, `animate-z-doze`, `animate-blink`, `animate-laugh-peek`, `animate-laugh-bounce`, `animate-window-open`, `animate-window-close`. Завжди в парі з `motion-reduce:animate-none`.

Контраст: `ink` 7,36 і `ink-muted` 5,24 на `canvas`; `on-accent` 4,79 на `accent`; `danger` 6,92 на `canvas` і 4,53 на `surface`. На `surface` основний текст — лише `ink` (`ink-muted` там нижче 4,5). Білий текст на `surface` не використовуємо.

## Компоненти

Кожен компонент лежить у `src/components/<Назва>/` разом з історією `<Назва>.stories.tsx`: одна історія Playground з Controls і вкладка Docs (опис, параметри, варіанти й стани, токени, коли використовувати, як брати в код).

Повний опис (пропси, стани, поведінка) — [docs/components.md](docs/components.md). Перш ніж змінювати компонент, прочитай його розділ там.

- **Button** — будь-яка кнопка: `size` `sm` | `md` | `lg`, `href`, `disabled` + `disabledReason`, `busy`, `variant` `default` | `primary` (одна головна дія на екрані) | `task` (кнопка вікна на панелі задач) | `menu` | `icon`, `pressed`, `current` (поточна сторінка), `expanded`, `fullWidth`.
- **Window** — рамка будь-якого вікна ретро-ОС; спільні стани вікон — `windowStates`.
- **ProjectWindow** — картка кейса у вікні: обкладинка ліворуч, текст праворуч.
- **ErrorWindow** — жартівливе вікно «Error» з кнопкою до контакту (діалог, лише хрестик).
- **Terminal** — вікно cmd.exe з контактом; без `email` — темна заметка (fun facts).
- **SpeechBubble** — репліка маскота в піксельній хмаринці.
- **WatchingBunny** — живий заєць, очі стежать за курсором.
- **DesktopIcon** — іконка-папка або ярлик на «столі».
- **AboutWindow** — вікно «Про мене» як вікно властивостей Win98.
- **TextField** — поле форми Win98.
- **ErrorSummary** — зведення помилок над формою (`box` | `bubble`).
- **ChatMascot** — зверушка Моті в чотирьох настроях.
- **ChatWindow** — вікно `chat.exe`, форма заявки як переписка з Моті.
- **MochiWindow** — вікно-файл сторінки «Про мене», Моті коментує текст.
- **MusicPlayer** — плеєр у вікні `music.mp3`.
- **Taskbar** — панель задач Windows 98, вона ж футер сайту і навігація: «Start», кнопки сторінок Desktop, About me, My projects, Write me (однакові на всіх сторінках — `siteQuickItems`), кнопки вікон.
- **Hero** (секція) — перший екран головної. Усі вікна сайту відкриваються, закриваються, тягнуться й згортаються через менеджер вікон `src/components/Hero/windowManager.tsx` (`useWindowManager` + `ManagedWindow`) і `useDraggable.ts`: нове вікно додавай через нього, свою логіку відкриття не пиши.

## Сторінки

- `/` — головна: «стіл» з вікнами (Hero + Taskbar) — [docs/homepage.md](docs/homepage.md).
- `/contact` — «Контакти»: chat.exe, read_me.txt, іконки «столу» — [docs/contact.md](docs/contact.md).
- `/about` — «Про мене»: hello.exe з папками, fun facts, плеєр — [docs/about.md](docs/about.md). Тексти — з відповідей Аліси, лише з фактів у `docs/about-facts.md`.
- `/work` — «Мої проєкти»: projects.exe із зайцем і картки кейсів; `/work/<адреса>` — сторінка кейса — [docs/work.md](docs/work.md).
- Секції сторінок — у `src/components/sections/` (не компоненти системи, історій не потребують). Спільний футер — `SiteFrame` і `usePageTaskbar` у `SiteFooter.tsx` — [docs/layout.md](docs/layout.md). Спільне для всіх сторінок (`OWNER`, `LINKS`, `LINKEDIN_URL`, `BEHANCE_URL`, `sendRequest`, `FAILED_TEXT`) — `src/lib/site.ts`.

## Кейси (Keystatic)

Кожен кейс — запис колекції «Work», а не окрема сторінка в коді.

- Поля кейса — `keystatic.config.ts` (корінь проєкту). Нове поле додавай там, підписи й підказки — англійською, простими словами.
- Текст і поля — `src/content/work/<slug>/index.mdoc`, картинки — `public/images/work/<slug>/`. Теку `<slug>` додає Keystatic, `{slug}` у шлях не пиши.
- Текст кейса — одне поле `fields.markdoc` (не застаріле `fields.document`); заголовки в тексті — з h2, бо h1 — назва кейса.
- `draft: true` — кейс не показуємо ніде на сайті, і за прямою адресою теж. Файл чернетки все одно видно в публічному репозиторії.
- Сайт читає кейси лише через `src/lib/cases.ts` (чернетки відсіюються там): `getCards()` — картки для головної, `getCases()` — для `/work` (лише кейси), `getCase()` — сторінка кейса. Проєкти без кейса — `COMING_SOON` у `src/lib/caseCard.ts`; щойно в адмінці зʼявиться опублікований кейс з тією ж адресою (`lorrydesk`, `vsl`), він стає на місце заглушки.
- Режим адмінки — `storage` у `keystatic.config.ts`: на живому сайті `github` (репозиторій `honey-xiao/portfolio-demo`), локально `local`; `NEXT_PUBLIC_KEYSTATIC_GITHUB=1` вмикає GitHub-режим і локально. Адмінку в продакшені не вимикай.
- Кейс, збережений на живому сайті, є лише на GitHub: перед роботою з кейсами спершу `git pull`.
- `src/app/api/keystatic`: перевірку `isOpen` не прибирай (у локальному режимі входу немає, адреса була б відкрита всім); без змінних GitHub App збірка проходить, а вхід відповідає 503.
- Код і історії не посилаються на файли кейсів (`src/content/work`, `public/images/work`): Аліса може видалити будь-який кейс в адмінці, і збірка впаде. Картинка для історій — `src/assets/stories/`.
- Превʼю чернеток (`src/lib/preview.ts`, `src/app/api/preview/`) — лише для того, хто увійшов в адмінку з правом запису; поза превʼю чернеток ніде не видно. Опис — [docs/work.md](docs/work.md).
- Сайт і адмінка мають окремі кореневі layout: `src/app/(site)/layout.tsx` і `src/app/(admin)/layout.tsx`. Стилі сайту в адмінку не підключай; її `<Suspense>` з `await connection()` не прибирай: без них падає збірка.

## Форма заявки

Форма — `chat.exe` (ChatWindow); перевірки й тексти — `src/lib/contact.ts`, лист через Resend — Server Action `src/lib/sendContact.ts`. Як працює — [docs/contact-form.md](docs/contact-form.md).

- Ключ — у змінній `RESEND_API_KEY` (локально `.env.local`, на сайті — Environment Variables на Vercel). Ключ у код не пишемо.
- Файли `.env*` не відкриваємо й не читаємо; вони в `.gitignore` і не відстежуються Git.

## Правила

### Значення — тільки з токенів

- Кольори, розміри тексту, радіуси й пропорції картинок — тільки з токенів `@theme`.
- Відступи в компонентах — тільки пʼять кроків: 8, 12, 16, 24, 32 px (`…-2`, `…-3`, `…-4`, `…-6`, `…-8`). Токени розкладки (`section`, `max-w-content`) — лише на рівні сторінки.
- Довільні значення в квадратних дужках заборонені (`p-[13px]`, `h-[150px]`, `rounded-[10px]`, `text-[#2B4BDB]`).
- Поза `src/app/globals.css` немає hex, rgb, hsl і класів стандартної палітри Tailwind (`text-white`, `bg-black`, `text-sm`, `rounded-md`). Після змін перевіряй, що в коді немає класів, яких немає в `@theme`.
- У документації й історіях токени називаємо іменами (`accent`, `ink-muted`, `rounded-control`), а не значеннями.
- Текст на `surface` — лише `ink`; текст на `accent` — лише `on-accent`. Нова пара «текст на фоні» — спершу перевір контраст (не нижче 4,5:1).

### Використання компонентів

- Спершу шукай готовий компонент у списку вище й у Storybook; новий робиш, лише якщо жоден не підходить.
- Будь-яка кнопка — компонент Button, не `<button>` чи `<a>` зі своїми стилями. Розмір `lg` — головні дії першого екрана, `sm` — міні-панель на телефоні, `md` — усе інше.
- Недоступна кнопка — через проп `disabled` (дає `aria-disabled` і `aria-describedby`) з поясненням у `disabledReason`, не через атрибут `disabled`.
- Будь-яке вікно ретро-ОС — компонент Window (або ProjectWindow / ErrorWindow поверх нього); рамку, смугу заголовка й кнопки керування вручну не збирай.
- Картка кейса — ProjectWindow; контакт у стилі ОС — Terminal; репліка маскота — SpeechBubble.
- Живий заєць (WatchingBunny) — не більше одного на екрані.
- Стилі компонента не перебивай ззовні класами: потрібен інший вигляд — додай варіант у сам компонент.

### Створення нових елементів

- Новий компонент — тека `src/components/<Назва>/` з `<Назва>.tsx` і `<Назва>.stories.tsx`.
- Кожен інтерактивний компонент має hover, видимий focus (пунктир `accent`) і, де можливо, недоступний стан; усе — токенами всередині компонента.
- JSDoc над компонентом і кожним пропсом; одна історія Playground з Controls для всіх варіантів і станів (`disabled` — перемикачем); Docs за структурою: опис, параметри, варіанти й стани, токени, коли використовувати, як брати в код.
- `title` історії — латиницею (`Components/Назва`, секції — `Sections/Назва`).
- Картинки — у `src/assets/`, імпортуються в код (виняток — картинки кейсів з Keystatic: вони в `public/images/work/`); розмір — токенами пропорцій або пропсом компонента, не висотою в дужках.
- Анімації — тільки токени `animate-*` у парі з `motion-reduce:animate-none`.
- Додав компонент — допиши його одним рядком у розділ «Компоненти» цього файлу, а повний опис — у [docs/components.md](docs/components.md).

### Підтримка єдиної системи

- Бракує значення (колір, розмір, відступ) — не вигадуй його в компоненті: опиши, чого бракує, і запитай мене. Новий токен додається лише в `@theme`, з назвою за роллю (не `pink`, не `-500`), і одразу на сторінку Tokens.
- Кольорових токенів не більше восьми; розмір тексту поза пʼятьма базовими — лише з назвою за роллю і якщо він використаний щонайменше двічі.
- Змінив компонент — у тому ж кроці онови його історію, docs у Storybook і розділ у [docs/components.md](docs/components.md). Змінився `@theme` — онови сторінку Tokens у Storybook, цей файл і перезапусти `npm run dev`.
- Перед комітом: `npm run lint` і `npm run build` без помилок, панель Accessibility у Storybook без нових Violations.
- Ширини сторінки: перевіряємо 375, 768, 1024 і 1440 px. Нижче 1280 (`xl`) — колонка (`HeroStacked`), ширина контенту — `max-w-content`; від 1280 — «стіл». Після першого екрана перед футером — `pb-section`. Опис секцій і поведінки — `docs/homepage.md`; змінив сторінку — онови і його.
- Розташування вікон на «столі» (від `xl`) — геометрія старого макета (числа в `src/components/Hero/Hero.tsx`), не токени; це місця, з яких вікна починають, поки їх не перетягнули. Зміни першого екрана перевіряй на 375, 768 і 1440 px: мобільна колонка й «стіл» — дві розкладки, правити треба обидві.
- Курсор сайту — `public/cursor.svg`.
- Шапка і футер — лише в `src/app/(site)/layout.tsx`, сторінки їх не повторюють. Футер (Taskbar) виводить `SiteFrame` з `src/components/sections/SiteFooter.tsx`; свої пункти «Start», міні-панель і кнопки вікон сторінка передає хуком `usePageTaskbar`, а `<Taskbar>` сама не ставить. Спільної шапки немає: навігація — у вікнах сторінок (див. [docs/layout.md](docs/layout.md)). Посилання на розділи головної з інших сторінок — з `/` (`/#about`).
- Назва, опис і картка посилання сторінки — лише через `pageMetadata` з `src/lib/seo.ts`.

## Посилання

- План сайту: [PLAN.md](PLAN.md)
- Опис головної сторінки (секції, `id`, поведінка на 375, 768, 1024, 1440, тексти форми): [docs/homepage.md](docs/homepage.md)
- Спільне для всіх сторінок (обгортка, футер, чому немає спільної шапки): [docs/layout.md](docs/layout.md)
- Опис сторінки «Контакти»: [docs/contact.md](docs/contact.md)
- Опис сторінки «Про мене»: [docs/about.md](docs/about.md)
- Опис сторінок проєктів: [docs/work.md](docs/work.md)
- Компоненти — пропси, стани, поведінка, менеджер вікон: [docs/components.md](docs/components.md)
- Форма заявки — як надсилається лист: [docs/contact-form.md](docs/contact-form.md)
- Storybook: локально `npm run storybook` (http://localhost:6006); опублікований — https://portfolio-demo-gilt-three.vercel.app/storybook/
- Сторінка токенів у Storybook: `Foundations/Tokens` (файл `src/Tokens.mdx`)
- Скіли проєкту: `.claude/skills/storybook`, `.claude/skills/vercel`
