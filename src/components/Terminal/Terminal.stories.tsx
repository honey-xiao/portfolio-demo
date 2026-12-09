import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Terminal, type TerminalProps } from "./Terminal";

const description = `
**Що це.** Темне сливове вікно cmd.exe з контактом для рекрутера: формат роботи, статус, пошта і посилання «[ Send message ]». У кінці блимає курсор. Без пошти, зі своїм вмістом — темна заметка (fun facts на сторінці «Про мене»).

**Параметри.**
- \`title\` — назва в рамці заголовка, за замовчуванням \`cmd.exe\`.
- \`email\` — пошта для рядка \`email:\` і посилання «Send message». Без неї контакту немає, лише \`children\`.
- \`children\` — свій вміст під заголовком (напр. факт у заметці «fun_fact_1»).
- \`lookingFor\` — формат роботи, за замовчуванням \`full-time\`.
- \`status\` — статус пошуку, за замовчуванням \`available\`.
- \`messageHref\` — куди веде «[ Send message ]», за замовчуванням \`mailto:\` на \`email\`; на сайті — \`#contact\`, відкриває вікно чату chat.exe.

**Варіанти і стани.** Два вигляди: контакт (з \`email\`) і заметка (\`children\` без \`email\`; в історії — перемикач \`asNote\`). Як усі вікна сайту: наведення на вікно — суцільна рамка \`accent\`, фокус усередині (Tab до посилання) — пунктирна рамка \`accent\` (\`windowStates\` з Window). Рядок заголовка (рамка з назвою тієї ж висоти, що й кнопки \`size-8\`) позначений \`data-window-titlebar\`: на «столі» за нього вікно перетягують. Пошта підкреслюється при наведенні; «Send message» при наведенні світлішає (\`canvas\` → \`line\`). Фокус з клавіатури на пошті й «Send message» — пунктир \`line\` (не \`accent\`: на темному \`ink\` він дає лише 2,08:1, а \`line\` — 9,37:1). Курсор блимає (\`animate-caret\`), а при «зменшеному русі» в системі стоїть нерухомо.

**Токени.** \`ink\` (фон), \`line\` (текст і рамки), \`canvas\` (посилання), \`line\` (пунктир фокусу на посиланнях), \`accent\` + \`rounded-card\` (рамка наведення й фокусу вікна), \`font-terminal\` + \`text-heading\` (назва), \`text-caption\` і \`text-body\` (рядки), \`drop-shadow-window\`, \`animate-caret\`, відступи 2, 3, 4, 6. Рядки команд набрані декоративним JetBrains Mono — це не токен, тільки для цього вікна.

**Коли використовувати.** Блок контакту в стилі ретро-ОС: перший екран, футер. Темні заметки з коротким текстом (fun facts).

**Коли ні.** Звичайний текст сторінки. JetBrains Mono поза цим вікном не використовуємо.

**Як брати в код.**
\`\`\`tsx
import { Terminal } from "@/components/Terminal/Terminal";

<Terminal email="hello@example.com" />

<Terminal title="fun_fact_1">
  <p>I love lobsters</p>
</Terminal>
\`\`\`
`;

type StoryArgs = TerminalProps & { asNote: boolean };

const meta = {
  title: "Components/Terminal",
  component: Terminal,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    asNote: {
      control: "boolean",
      description: "Показати заметку: без пошти, зі своїм текстом (лише в історії).",
    },
    title: { control: "text" },
    children: { control: false },
    messageHref: { control: "text" },
    email: { control: "text" },
    lookingFor: { control: "text" },
    status: { control: "text" },
  },
  args: {
    asNote: false,
    title: "cmd.exe",
    email: "alisahordon@gmail.com",
    lookingFor: "full-time",
    status: "available",
  },
  render: ({ asNote, ...args }) =>
    asNote ? (
      <Terminal title={args.title === "cmd.exe" ? "fun_fact_1" : args.title}>
        <p>I love lobsters</p>
      </Terminal>
    ) : (
      <Terminal {...args} />
    ),
  decorators: [
    (Story) => (
      <div className="bg-canvas p-8">
        {/* story frame only: the terminal width on the hero */}
        <div style={{ width: 350 }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
