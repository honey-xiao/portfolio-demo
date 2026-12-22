import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "./Button";

const description = `
**Що це.** Піксельна кнопка в стилі Windows 98 — єдина кнопка сайту. Світла фаска зверху-зліва, темна знизу-справа, прямі кути. Перенесена з кнопки старого першого екрана (BevelButton).

**Параметри.**
- \`children\` — текст кнопки (обовʼязковий).
- \`size\` — \`"sm"\`, \`"md"\` (за замовчуванням) або \`"lg"\`.
- \`href\` — якщо задано, кнопка стає посиланням \`<a>\`. Сторінку сайту (\`/about\`) відкриває без перезавантаження, з crossfade між сторінками; \`#секція\`, \`mailto:\` і інші сайти — звичайне посилання.
- \`onClick\` — дія для кнопки без \`href\`.
- \`disabled\` — \`false\` за замовчуванням.
- \`disabledReason\` — чому кнопка недоступна, за замовчуванням «This action is not available yet.».
- \`type\` — \`"button"\` (за замовчуванням) або \`"submit"\` у формі.
- \`busy\` — дія вже виконується (стан loading), \`false\` за замовчуванням. Текст на час дії задає батько (у chat.exe — «Sending…»).
- \`variant\` — \`"default"\` (за замовчуванням), \`"primary"\` — головна дія, залита \`accent\` (одна на екрані: «Write me» на панелі задач), \`"task"\` — кнопка відкритого вікна на панелі задач (вміст ліворуч, значок вікна дає батько), \`"menu"\` — рядок меню Start на панелі задач, або \`"icon"\` — лише піксельний значок без підкладки й фаски (кнопки плеєра MusicPlayer): значок \`ink\`, наведення й \`pressed\` — \`accent\`, натискання — зсув на піксель униз, фокус — пунктир \`accent\`, недоступна — \`ink-muted\`. \`size\` на нього не впливає (відступ 2); назва кнопки — \`sr-only\` текст поруч зі значком.
- \`pressed\` — кнопка-перемикач (\`aria-pressed\`); \`true\` — натиснута. На панелі задач так позначено активне вікно.
- \`current\` — кнопка веде на сторінку, де людина вже є (\`aria-current="page"\`): вдавлена, з крапкою «•» перед текстом (від \`xl\`), \`false\` за замовчуванням. Для \`default\` і \`primary\`.
- \`fullWidth\` — на всю ширину батька (\`false\` за замовчуванням): ряд кнопок однієї ширини, як у info.exe.
- \`expanded\` і \`controls\` — кнопка відкриває меню (\`aria-expanded\`, \`aria-controls\`); відкрите — кнопка натиснута. Так працює «Start».

**Варіанти і стани.**
- Розмір \`sm\`: текст \`text-body\`, відступи \`px-2 py-3\` — вузька по ширині, висока під палець. Кнопки міні-панелі на телефоні (About, Projects, Write me).
- Розмір \`md\`: текст \`text-body\`, відступи \`px-4 py-2\`. Кнопки в картках проєктів («View») і у вікнах помилки («Fix it!»).
- Розмір \`lg\`: текст \`text-lead\`, відступи \`px-6 py-3\`. Головні кнопки першого екрана («About me», «My projects», «Write me»).
- Наведення: заливка плавно (200 мс, \`transition-colors\`) стає \`line\`. Натискання — фаска інвертується одразу. Контур фокусу з клавіатури зʼявляється одразу, без переходу. Спробуйте в історії: наведіть курсор, затисніть кнопку, натисніть Tab.
- Натиснута (\`pressed\` або \`expanded\`): фаска інвертована, заливка \`line\` — як кнопка активного вікна на панелі задач Win98.
- Варіант \`menu\`: пласка, на всю ширину, текст зліва; наведення й фокус — фон \`accent\`, текст \`on-accent\`. Нижче \`xl\` (телефон, планшет) відступи зверху й знизу 3, тож рядок не нижчий за 44 px — під палець.
- Варіант \`primary\`: заливка \`accent\`, текст \`on-accent\` (4,79:1), та сама фаска; наведення — заливка \`ink\` (\`on-accent\` на \`ink\` 9,96:1). Недоступна — як звичайна недоступна.
- Варіант \`task\`: як \`default\`, але вміст притиснутий ліворуч — так кнопка вікна читається як вкладка, а не як дія.
- Поточна сторінка (\`current\`): фаска інвертована (\`default\` ще й заливка \`line\`), перед текстом крапка «•», щоб не плутати з натиснутою кнопкою активного вікна; нижче \`xl\` крапки немає (кнопок вікон там немає, а кнопка міні-панелі вузька). Лишається натискною.
- Натискання: фаска інвертується (\`shadow-bevel-pressed\`).
- Фокус з клавіатури: пунктирний контур \`accent\`.
- Недоступна: \`aria-disabled="true"\` (не атрибут \`disabled\`), тому кнопка лишається у фокусі з клавіатури, а екранний читач чує причину з \`disabledReason\` через \`aria-describedby\`. Вигляд: пласка, заливка \`line\`, текст \`ink-muted\`, без фаски; клік нічого не робить.
- Виконується (\`busy\`): \`aria-busy\` і \`aria-disabled\`, вигляд як у недоступної, повторне натискання нічого не робить і форму вдруге не надсилає; лишається тим самим елементом, тож фокус не губиться. Так кнопка «Send request» у chat.exe показує «Sending…», поки йде лист.

**Токени.** \`canvas\` (заливка), \`line\` (світла фаска, hover, недоступна), \`ink\` (текст, темна фаска), \`accent\` (темна фаска, фокус), \`ink-muted\` (текст недоступної), \`on-accent\` (текст рядка меню при наведенні), \`shadow-bevel\`, \`shadow-bevel-pressed\`, \`font-sans\`, \`text-body\`, \`text-lead\`, \`rounded-control\`, відступи 2, 3, 4, 6.

**Коли використовувати.** Будь-яка дія чи перехід, який має виглядати кнопкою: навігація першого екрана, кнопки в картках проєктів, «Fix it!», надсилання форми. \`primary\` — лише для однієї головної дії на екрані.

**Коли ні.** Посилання всередині тексту (там звичайне підкреслене посилання) і посилання в треї панелі задач. Кнопки керування вікном (згорнути, розгорнути, закрити) — це окремі піксельні іконки, не ця кнопка.

**Як брати в код.**
\`\`\`tsx
import { Button } from "@/components/Button/Button";

<Button size="lg" href="#about">About me</Button>
<Button onClick={openAllProjects}>My projects</Button>
<Button disabled disabledReason="Case study is coming soon.">View</Button>
<Button variant="primary" href="/contact" current>Write me</Button>
\`\`\`
`;

const meta = {
  title: "Components/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: description } },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    disabledReason: { control: "text" },
    href: { control: "text" },
    children: { control: "text" },
    onClick: { control: false },
    type: { control: false },
    busy: { control: "boolean" },
    variant: { control: "select", options: ["default", "primary", "task", "menu", "icon"] },
    pressed: { control: "boolean" },
    current: { control: "boolean" },
    expanded: { control: "boolean" },
    controls: { control: false },
    fullWidth: { control: "boolean" },
  },
  args: {
    children: "My projects",
    size: "md",
    disabled: false,
    disabledReason: "This action is not available yet.",
    busy: false,
    variant: "default",
  },
  decorators: [
    (Story) => (
      <div className="bg-canvas p-8">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
