@AGENTS.md

# Портфоліо Аліси (Xiao)

## Стек

- Next.js (App Router)
- TypeScript
- Tailwind CSS (v4, токени в блоці `@theme` у `src/app/globals.css`)
- Storybook 10 (`@storybook/nextjs-vite`, аддони docs і a11y); збирається разом із сайтом у `public/storybook`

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
  - шрифти: `font-pixel` (Pixelify Sans: заголовки вікон, «Portfolio»), `font-sans` (Space Grotesk: увесь читабельний текст), `font-mono` (IBM Plex Mono: підписи, шляхи), `font-terminal` (VT323: заголовок терміналу); підключені в `src/app/fonts.ts`;
  - розміри: `text-caption`, `text-body`, `text-lead`, `text-heading`, `text-display`; висота рядка, трекінг і жирність задані парами в `@theme`;
  - JetBrains Mono — декоративний, не токен: лише рядки терміналу через `jetbrainsMono.className`.
- **Відступи:** у компонентах лише пʼять кроків 8, 12, 16, 24, 32 px → числа 2, 3, 4, 6, 8 у класах (`p-3`, `gap-6`).
- **Розкладка сторінки (тільки на рівні сторінки, не в компонентах):** `section` (`py-section`, `gap-section`), `max-w-content`.
- **Радіуси:** `rounded-control` (кнопки, поля), `rounded-card` (картки, вікна) — обидва 0, кути прямі.
- **Пропорції картинок:** `aspect-cover` (обкладинка кейса), `aspect-portrait` (портрет, аватар).
- **Тіні:** `drop-shadow-window` (вікна), `shadow-bevel` і `shadow-bevel-pressed` (фаска кнопки з `line`, `ink`, `accent`).
- **Анімації (піксельні кроки):** `animate-caret`, `animate-bob`, `animate-breathe`, `animate-z-float`, `animate-laugh-peek`, `animate-laugh-bounce`, `animate-window-open`, `animate-window-close`. Завжди в парі з `motion-reduce:animate-none`.

Контраст: `ink` 7,36 і `ink-muted` 5,24 на `canvas`; `on-accent` 4,79 на `accent`; `danger` 6,92 на `canvas` і 4,53 на `surface`. На `surface` основний текст — лише `ink` (`ink-muted` там нижче 4,5). Білий текст на `surface` не використовуємо.

## Компоненти

Кожен компонент лежить у `src/components/<Назва>/` разом з історією `<Назва>.stories.tsx`: одна історія Playground з Controls і вкладка Docs (опис, параметри, варіанти й стани, токени, коли використовувати, як брати в код).

- **Button** — піксельна кнопка Windows 98. Пропси: `children`, `size` (`md` | `lg`), `href` (стає `<a>`), `onClick`, `disabled`, `disabledReason`, `type`. Стани: hover, натискання (інвертована фаска), фокус (пунктир `accent`), недоступна через `aria-disabled` з поясненням через `aria-describedby`.
- **Window** — рамка вікна ретро-ОС (заголовок `accent`, кнопки керування). Пропси: `title`, `children`, `size` (`md` | `lg`), `onClose`, `closeLabel`, `titleAs`.
- **ProjectWindow** — картка кейса у вікні: `title`, `path`, `description`, `kind` (`web` | `mobile`), `href`, `onClose`. Стани: hover (суцільна рамка `accent`), фокус усередині (пунктирна рамка `accent`).
- **ErrorWindow** — жартівливе вікно «Error» з кнопкою до контакту: `message`, `actionLabel`, `href`, `onClose`.
- **Terminal** — вікно cmd.exe з контактом: `email`, `lookingFor`, `status`.
- **SpeechBubble** — піксельна хмаринка з текстом: `children`, `cols`, `rows`, `tail`, `pixel`.
- **WatchingBunny** — маскот, очі стежать за курсором, кліпає, засинає: `width`, `initialMode`.
- **DesktopIcon** — іконка-папка в info.exe (навігація по проєктах): `label`, `icon`, `iconWidth`, `onClick`, `expanded`, `iconRef`. Стани: hover, фокус.
- **Hero** (секція, `Sections/Hero` у Storybook) — перший екран, збирає всі компоненти вище.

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
- Будь-яка кнопка — компонент Button, не `<button>` чи `<a>` зі своїми стилями. Розмір `lg` — головні дії першого екрана, `md` — усе інше.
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
- Картинки — у `src/assets/`, імпортуються в код; розмір — токенами пропорцій або пропсом компонента, не висотою в дужках.
- Анімації — тільки токени `animate-*` у парі з `motion-reduce:animate-none`.
- Додав компонент — допиши його в розділ «Компоненти» цього файлу.

### Підтримка єдиної системи

- Бракує значення (колір, розмір, відступ) — не вигадуй його в компоненті: опиши, чого бракує, і запитай мене. Новий токен додається лише в `@theme`, з назвою за роллю (не `pink`, не `-500`), і одразу на сторінку Tokens.
- Кольорових токенів не більше восьми; розмір тексту поза пʼятьма базовими — лише з назвою за роллю і якщо він використаний щонайменше двічі.
- Змінив компонент — у тому ж кроці онови його історію й docs. Змінився `@theme` — онови сторінку Tokens у Storybook, цей файл і перезапусти `npm run dev`.
- Перед комітом: `npm run lint` і `npm run build` без помилок, панель Accessibility у Storybook без нових Violations.
- Розташування вікон на першому екрані — геометрія старого макета (числа в `src/components/Hero/Hero.tsx`), не токени.
- Курсор сайту — `public/cursor.svg`.

## Посилання

- План сайту: [PLAN.md](PLAN.md)
- Storybook: локально `npm run storybook` (http://localhost:6006); опублікований — https://portfolio-demo-gilt-three.vercel.app/storybook/
- Сторінка токенів у Storybook: `Foundations/Tokens` (файл `src/Tokens.mdx`)
- Скіли проєкту: `.claude/skills/storybook`, `.claude/skills/vercel`
