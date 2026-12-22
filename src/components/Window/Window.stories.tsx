import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { Window } from "./Window";

const description = `
**Що це.** Рамка вікна ретро-ОС (Windows 98) — основа для info.exe, вікон проєктів і вікон Error. Сама по собі нічого не знає про вміст: усе, що всередині, передається як \`children\`.

**Параметри.**
- \`title\` — назва в смузі заголовка (обовʼязкова).
- \`children\` — вміст під смугою заголовка (обовʼязковий).
- \`size\` — \`"md"\` (за замовчуванням) або \`"lg"\`.
- \`onClose\` — якщо задано, хрестик стає кнопкою «Закрити».
- \`closeLabel\` — підпис хрестика для екранних читачів, за замовчуванням \`Close {title}\`.
- \`onMinimize\` — якщо задано, «_» стає кнопкою «Згорнути»: менеджер вікон ховає вікно в його кнопку на панелі задач (Taskbar).
- \`maximizeHref\` — адреса повної сторінки вікна (напр. \`/contact\`): «□» стає посиланням «Розгорнути», яке відкриває вікно на всю сторінку. Без неї «□» декоративна.
- \`maximizeLabel\` — підпис «□» для екранних читачів, за замовчуванням \`Open {title} as a full page\`.
- \`minimizeLabel\` — підпис «_» для екранних читачів, за замовчуванням \`Minimize {title}\`.
- \`closeOnly\` — лише хрестик, без «_» і «□» (\`false\` за замовчуванням): діалогове вікно, як помилка в Windows 98. Так зроблено ErrorWindow. \`"phone"\` — лише хрестик вужче 768px (сторінка кейса). Задовга назва обрізається трьома крапками.
- \`titleAs\` — \`"p"\` (за замовчуванням) або \`"h2"\`, коли назва вікна — заголовок картки.

**Варіанти і стани.**
- \`md\`: відступи 3, кнопки керування \`size-6\` (нижче \`xl\`, на телефоні й планшеті, — \`size-8\` і смуга заголовка з відступами \`py-2\`, як у \`lg\`, щоб хрестик не займав усю її висоту). Вікна проєктів і помилок.
- \`lg\`: відступи 4, вища смуга заголовка (\`py-2\`), кнопки керування \`size-8\`. Велике вікно info.exe.
- Кнопки керування намальовані токенами: фаска як у Button (\`shadow-bevel\`), фон \`canvas\`, піксельні значки \`accent\`.
- Стани всього вікна, однакові для всіх вікон сайту (Window, ProjectWindow, AboutWindow, ErrorWindow, ChatWindow, а також Terminal): наведення — суцільна рамка \`accent\` навколо вікна, плавно проявляється за 200 мс (\`transition-colors\`); фокус усередині (Tab до кнопки, поля чи хрестика) — пунктирна рамка \`accent\`, одразу, без переходу. Класи — константа \`windowStates\` у \`Window.tsx\`.
- Смуга заголовка позначена \`data-window-titlebar\`: на «столі» сайту за неї вікно перетягують (\`useDraggable\` у Hero). Кнопки в смузі перетягування не запускають.
- Нижче \`xl\` область натискання справжніх кнопок керування на 8px більша з усіх боків (32 → 48px), щоб у них легко було влучити пальцем.
- Без \`onClose\` і \`onMinimize\` кнопки керування декоративні («□» — завжди). З ними хрестик і «_» — справжні кнопки: наведення — фон світлішає до \`line\`; натискання — фаска інвертується (\`shadow-bevel-pressed\`), хрестик зсувається на піксель; фокус з клавіатури — пунктир \`on-accent\`.

**Токени.** \`surface\` (тіло), \`line\` (рамка, наведення на хрестик), \`accent\` (смуга заголовка, значки кнопок керування, рамка наведення й фокусу), \`canvas\` (кнопки керування), \`shadow-bevel\` / \`shadow-bevel-pressed\` (фаска кнопок керування), \`rounded-control\`, \`on-accent\` (назва), \`font-pixel\`, \`text-heading\`, \`rounded-card\`, \`drop-shadow-window\`, відступи 2, 3, 4.

**Коли використовувати.** Будь-який блок, що має виглядати як вікно ОС: вікна першого екрана, картки кейсів, майбутні вікна «Про мене» чи контактів.

**Коли ні.** Темне вікно терміналу — це окремий компонент \`Terminal\`. Звичайні секції сторінки без рамки вікна.

**Як брати в код.**
\`\`\`tsx
import { Window } from "@/components/Window/Window";

<Window title="info.exe" size="lg">
  <p className="px-4 font-sans text-body text-ink">…</p>
</Window>
\`\`\`
`;

const meta = {
  title: "Components/Window",
  component: Window,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    title: { control: "text" },
    size: { control: "select", options: ["md", "lg"] },
    titleAs: { control: "select", options: ["p", "h2"] },
    children: { control: false },
    onClose: { control: false },
    closeLabel: { control: "text" },
    onMinimize: { control: false },
    minimizeLabel: { control: "text" },
    closeOnly: { control: "select", options: [false, true, "phone"] },
    maximizeHref: { control: "text" },
    maximizeLabel: { control: "text" },
  },
  args: {
    title: "info.exe",
    size: "md",
    titleAs: "p",
    onClose: fn(),
    onMinimize: fn(),
    children: <p className="px-3 font-sans text-body text-ink">Window content goes here.</p>,
  },
  decorators: [
    (Story) => (
      <div className="bg-canvas p-8">
        {/* story frame only: a typical window width on the hero */}
        <div style={{ width: 350 }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof Window>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
