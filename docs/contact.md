# Сторінка «Контакти» — `/contact`

Окрема сторінка для рекрутерів і всіх, кому зручніше одразу потрапити до форми (посилання з LinkedIn чи з листа). Не повторює головну, а додає те, чого там немає: що варто знати до листа. Вона теж виглядає як «стіл» ретро-ОС: іконка, вікна Windows 98, палітра й шрифти з токенів. Заголовок — рядок терміналу «C:\Alisa> write_me_» з миготливим курсором (`font-terminal`, `text-title`), як cmd.exe на головній; екранні читачі й пошук отримують звичайні слова «Write me — Alisa Hordon (Xiao), UI/UX designer». Під ним — «Tell me about the role — I reply within 1 working day.» На головній вікно chat.exe лишається; його «□» на «столі» відкриває цю сторінку.

Код: `src/app/(site)/contact/page.tsx` (заголовок вкладки й опис), секція `src/components/sections/ContactPage.tsx`; спільні посилання, ім'я й надсилання заявки — `src/lib/site.ts`.

Ширини: **375**, **768**, **1024**, **1440**. Контент обмежений `max-w-content`, перед футером — `pb-section`. Вікна: одна колонка на телефоні, дві рівні з `md` (768), з `xl` (1280) — сітка на три: chat.exe займає одну (≈ ширина chat.exe на «столі» головної, ≈ 420px), read_me.txt — дві, і його групи стоять у дві колонки. Форма не розтягується, порожнього місця немає.

---

## 0. Заголовок

- **375:** рядок терміналу 40px в один рядок, під ним текст.
- **768 / 1024 / 1440:** те саме, 56px, на всю ширину над вікнами.

## 1. Форма — `#contact`

**Зміст.** Вікно chat.exe (ChatWindow) — та сама форма заявки, що на головній: Моті, поля Name, Email, Message, «Send request», лист через Resend. Хрестик вікна веде на головну.

- **375:** на всю ширину, перша.
- **768 / 1024:** ліва з двох колонок (≈ 330 / 456px).
- **1440:** ліва третина (≈ 420px).

## 2. Що знати до листа — `#before-you-write`

**Зміст.** Вікно «read_me.txt»: «Hi! A few things that help before you write:» і три групи з підзаголовками (`font-pixel`), кожна — темний втиснутий блок у стилі cmd.exe, як анкета в About me (`bg-ink`, текст `line`): зліва підпис «> …», справа відповідь, між рядками тонка лінія.

- **The job I’m after:** looking for — a full-time role in a product team; i design — mobile apps and web products for business; works — remote, on-site or hybrid; open to roles in — Slovakia, Ukraine, Czechia and Austria; can start — right away; relocation — not within Slovakia; Czechia or Ukraine — let’s discuss; Austria — open to talk, but most likely not.
- **About me:** based in — Bratislava, Slovakia · CET (UTC+1); speaks — Ukrainian, English, Slovak.
- **Writing to me:** replies — within 1 working day; good to mention — the role, the team and a link to the product.
- **Or find me here:** пошта текстом `alisahordon@gmail.com` — посилання `mailto:`, відкриває поштову програму; поруч кнопка «Copy email» (Button `md`): копіює адресу, на 2 секунди пише «Copied!», екранні читачі чують «Email copied» (рядок `role="status"`); якщо браузер не дав скопіювати — під кнопкою текст «Couldn’t copy — select the address and copy it yourself.». Нижче — інші канали: LinkedIn, Behance. Окремі посилання — не нижчі за 24px (`min-h-6`), щоб у них легко влучити.

Назва вікна коротка навмисно: заголовки вікон не переносяться, а довга назва з кнопками ширша за телефон.

- **375:** на всю ширину, під формою; групи одна під одною.
- **768 / 1024:** права з двох колонок; групи одна під одною.
- **1440:** праві дві третини; групи у дві колонки (container query `@2xl`): зліва «The job I’m after», справа «About me», «Writing to me» і посилання.
- **Усі ширини:** пошта й «Copy email» в одному рядку, якщо влазять (на 375 кнопка переходить під адресу); LinkedIn і Behance — рядком під ними.

## 3. Іконки «столу»

**Зміст.** Під «read_me.txt» — ряд іконок (DesktopIcon), як ярлики на робочому столі Windows: один набір піксельних іконок Аліси (`src/assets/contact/`, кадр 140×170, контур `ink`, на екрані 56px — кожен піксель малюнка рівно 4px): «Desktop» (монітор, екран `accent`) веде на головну; «My projects» (зірочка) — на головну з трьома кейсами (`/#projects`); «About me» (зайчик) — на сторінку «Про мене» (`/about`).

- **375:** три іконки в один ряд під «read_me.txt».
- **768 / 1024:** під «read_me.txt» у правій колонці.
- **1440:** під «read_me.txt», у правих двох третинах.

## 4. Футер — `#footer`

**Зміст.** Спільний футер усіх сторінок — панель задач з `src/app/(site)/layout.tsx` (опис — [layout.md](layout.md)). Сторінка дає йому свої пункти (`usePageTaskbar`). Пункти «Start» і кнопки сторінок поруч зі «Start»: About me → сторінка «Про мене» (`/about`), My projects → `/#projects` (на «столі» відкриває всі три кейси), Write me — поточна сторінка (вдавлена, `aria-current`), ставить курсор у поле Name.

- **375 / 768 / 1024:** футер у кінці сторінки (посилання, «©», годинник), до низу екрана прилипає міні-панель: Start · About · Projects · Write me (Write me вдавлена — ти тут).
- **1440:** панель задач прилипає до низу екрана: «Start», за бороздкою Desktop · About me · My projects · Write me. На телефоні Desktop — у меню «Start».
