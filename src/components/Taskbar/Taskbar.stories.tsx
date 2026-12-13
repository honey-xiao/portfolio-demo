import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { Taskbar, type TaskbarProps } from "./Taskbar";

const description = `
**Що це.** Панель задач Windows 98 — футер сайту (\`<footer id="footer">\`). Зліва «Start» зі значком-зірочкою і меню, за бороздкою — кнопки сторінок (як Quick Launch у Win98), за другою бороздкою — кнопки відкритих вікон, справа простим текстом на панелі — посилання, «© рік ім'я» і годинник.

**Параметри.**
- \`startItems\` — пункти меню Start (\`{ label, onSelect }\`, обовʼязковий): на сайті About me, My projects, Write me. Після вибору меню закривається.
- \`quickItems\` — кнопки сторінок поруч зі «Start» (\`{ label, shortLabel?, href?, onSelect?, current?, primary?, wideOnly? }\`): на всіх сторінках Desktop, About me, My projects, Write me. \`wideOnly\` — лише на «столі»: на міні-панелі телефона п'ять кнопок не влазять, тому Desktop там — у меню «Start». На «столі» — у панелі, нижче \`xl\` — на міні-панелі (підпис \`shortLabel\`: About, Projects). \`current\` — сторінка, де людина вже є; \`primary\` — головна дія (Write me). \`onSelect\` замість переходу за \`href\` (на «столі» головної My projects відкриває кейси). Порожній список — лише «Start». Без пропа міні-панелі немає. Однаковий набір для сторінок дає \`siteQuickItems\` з \`SiteFooter.tsx\`.
- \`links\` — посилання в треї й унизу меню Start (\`{ label, href }\`, обовʼязковий): LinkedIn, Behance, Email.
- \`owner\` — імʼя в рядку «© рік імʼя» (обовʼязковий).
- \`year\` — рік; за замовчуванням поточний, з годинника браузера.
- \`windows\` — кнопки відкритих вікон (\`{ id, title, minimized, active }\`). Без них середина порожня (так на телефоні).
- \`onWindowClick\` — клік по кнопці вікна. На сайті: згорнуте — розгортається, активне — згортається, інше — піднімається нагору.
- \`windowRef\` — ref обгортки кнопки вікна: менеджер вікон «кидає» туди контур, коли вікно згортається.

**Як працює.**
1. «Start» — Button з \`expanded\` і піксельною зірочкою сайту перед словом (як прапорець Windows): відкрите меню — кнопка натиснута. Групи розділяють бороздки Win98 — темна лінія \`ink-muted\` і світла \`line\` поруч, декоративні. Меню — панель \`surface\` з фаскою і полосою \`accent\` зліва, пункти — Button \`menu\`. Закривається вибором пункту, Esc (фокус повертається на «Start») і кліком поза меню.
2. Кнопки сторінок — Button (\`md\`, нижче \`xl\` — \`sm\` на всю ширину): поточна сторінка — \`current\` (вдавлена, з крапкою, \`aria-current="page"\`), Write me — \`primary\`. Посилання, якщо є \`href\`.
3. Кнопки вікон — Button \`task\` з \`pressed\` і значком вікна (смуга \`accent\` над світлим тілом): активне вікно натиснуте. Згорнуте вікно для екранного читача має приписку «(minimized)». Порядок кнопок — порядок відкриття, не «хто попереду».
4. Права частина — без рамки, текстом на панелі: посилання (завжди підкреслені, при наведенні лінія товща, пунктир \`accent\` на фокусі), крапка-розділювач, «© рік імʼя» і годинник. Рік і час читаються лише в браузері після монтування: сторінка збирається наперед, і дата на сервері «замерзла» б.
5. На «столі» (від \`xl\`) панель прилипає до низу екрана, як справжня панель задач. Нижче \`xl\` футер — звичайний, у кінці сторінки, лише з посиланнями, «©» і годинником, а до низу екрана прилипає міні-панель: «Start» (без зірочки — її відділяє бороздка, а кнопкам потрібне місце), бороздка і кнопки \`quickItems\` (Button \`sm\`; ряд ділять за довжиною підпису, тож текст влазить від 360 px), завжди під пальцем. Меню «Start» — те саме, що на «столі».

**Варіанти і стани.** Міні-панель видно у вікні історії вужчому за 1280px (Viewport у панелі інструментів Storybook). Без вікон / з вікнами (одне активне, одне згорнуте); меню Start відкрите й закрите. Стани кнопок — з Button (hover, натискання, фокус, натиснута). Перемикач \`withWindows\` в історії ховає кнопки вікон, як на телефоні.

**Токени.** \`surface\` (панель і меню), \`line\` (верхня межа, розділювач у меню, світла лінія бороздки, натиснуті кнопки), \`ink-muted\` (темна лінія бороздки), \`accent\` (полоса меню, Write me, смуга значка вікна, фокус), \`ink\` (текст трею), \`shadow-bevel\`, \`font-pixel\` («Start»), \`font-mono\` + \`text-caption\` (трей), відступи 2, 3, 6.

**Коли використовувати.** Лише як футер сайту, один раз — у \`src/app/(site)/layout.tsx\` (через \`SiteFrame\` з \`src/components/sections/SiteFooter.tsx\`). Сторінки панель не ставлять: свої пункти «Start», міні-панель і кнопки вікон вони передають хуком \`usePageTaskbar\` (див. \`docs/layout.md\`).

**Коли ні.** Навігація всередині вікон (там DesktopIcon і кнопки info.exe).

**Як брати в код.** Панель уже стоїть у layout; сторінка лише передає їй своє (посилання й ім'я — спільні, з \`src/lib/site.ts\`):
\`\`\`tsx
import { siteQuickItems, usePageTaskbar } from "@/components/sections/SiteFooter";

usePageTaskbar({
  startItems: [{ label: "About me", onSelect: () => router.push("/about") }],
  quickItems: siteQuickItems("about"),
  windows: wm.taskOrder.map((id) => ({ id, title: titleOf(id), minimized: wm.isMinimized(id), active: wm.top === id })),
  onWindowClick: onTaskbarWindow,
  windowRef: (id) => wm.dockRef(id),
});
\`\`\`
`;

type StoryArgs = TaskbarProps & { withWindows: boolean };

const sampleWindows = [
  { id: "about", title: "Alisa.exe", minimized: false, active: false },
  { id: "contact", title: "chat.exe", minimized: false, active: true },
  { id: "project-folio", title: "Folio.app", minimized: true, active: false },
];

const meta = {
  title: "Components/Taskbar",
  component: Taskbar,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    withWindows: {
      control: "boolean",
      description: "Показати кнопки відкритих вікон (на телефоні їх немає; лише в історії).",
    },
    owner: { control: "text" },
    year: { control: "number" },
    startItems: { control: false },
    links: { control: false },
    windows: { control: false },
    onWindowClick: { control: false },
    windowRef: { control: false },
    quickItems: { control: false },
  },
  args: {
    withWindows: true,
    owner: "Alisa Hordon (Xiao)",
    startItems: [
      { label: "About me", onSelect: fn() },
      { label: "My projects", onSelect: fn() },
      { label: "Write me", onSelect: fn() },
    ],
    links: [
      { label: "LinkedIn", href: "#linkedin" },
      { label: "Behance", href: "#behance" },
      { label: "Email", href: "mailto:alisahordon@gmail.com" },
    ],
    quickItems: [
      { label: "Desktop", href: "#home", wideOnly: true },
      { label: "About me", shortLabel: "About", href: "#about", current: true },
      { label: "My projects", shortLabel: "Projects", onSelect: fn() },
      { label: "Write me", href: "#contact", primary: true },
    ],
    onWindowClick: fn(),
  },
  render: ({ withWindows, ...args }) => (
    <Taskbar {...args} windows={withWindows ? sampleWindows : []} />
  ),
  decorators: [
    (Story) => (
      // story frame only: room above the bar for the Start menu
      <div className="flex flex-col justify-end bg-canvas pt-8" style={{ minHeight: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
