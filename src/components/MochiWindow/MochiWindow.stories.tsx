import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { MochiWindow, type MochiWindowProps } from "./MochiWindow";

const description = `
**Що це.** Вікно-файл сторінки «Про мене» (\`my_story.exe\`, \`tools.exe\`, Корзина). Під заголовком — шлях, як у провіднику (\`hello > my story\`). Усередині — окреме поле помічника ліворуч, де сидить Моті (ChatMascot) і коментує файл у хмаринці (SpeechBubble \`chat\`), як собачка-помічник у пошуку старої Windows, і світлий «аркуш» з текстом.

**Параметри.**
- \`title\` — назва файлу в смузі заголовка (обовʼязковий).
- \`path\` — шлях під заголовком (\`font-mono\`, \`text-caption\`, \`ink\`).
- \`children\` — вміст файлу (обовʼязковий).
- \`mochi\` — репліка Моті (обовʼязковий).
- \`mood\` — настрій Моті: \`listening\` | \`confused\` | \`party\` | \`asleep\`.
- \`maxHeight\` — найбільша висота аркуша, px; довший текст прокручується всередині (тоді аркуш стає в Tab-порядок, щоб прокрутка працювала з клавіатури).
- \`onClose\`, \`onMinimize\` — хрестик і «_» стають кнопками (як у Window).
- \`closeOnly\` — лише хрестик (на телефоні й планшеті).
- \`titleAs\` — рівень заголовка, за замовчуванням \`h2\`.

**Варіанти і стани.** Розкладка залежить від ширини самого вікна (container query): від 448px — Моті ліворуч у стовпчику (третина ширини), хмаринка над ним з хвостиком униз; вужче (телефон) — Моті рядком над аркушем, хмаринка праворуч з хвостиком уліво. Стани рамки — з Window (hover — суцільна \`accent\`, фокус усередині — пунктирна), кнопок — з Window.

**Токени.** Аркуш — \`line\` з \`shadow-bevel-pressed\`, текст \`ink\`, \`font-sans\` + \`text-body\`; поле помічника — \`canvas\` з \`shadow-bevel-pressed\`; шлях — \`font-mono\` + \`text-caption\`; відступи 3 і 4.

**Коли використовувати.** Вікна-файли, які відкриваються з папок на сторінці «Про мене».

**Коли ні.** Головне вікно (hello.exe) — звичайний Window; заметки fun facts — Terminal; кейси — ProjectWindow.

**Як брати в код.**
\`\`\`tsx
import { MochiWindow } from "@/components/MochiWindow/MochiWindow";

<MochiWindow title="my_story.exe" path="hello > my story" mood="listening" mochi="This one is long!" maxHeight={520} onClose={() => wm.close("story")}>
  <p>…</p>
</MochiWindow>
\`\`\`
`;

type StoryArgs = MochiWindowProps & { width: number };

const meta = {
  title: "Components/MochiWindow",
  component: MochiWindow,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    width: {
      control: { type: "range", min: 320, max: 800, step: 10 },
      description: "Ширина вікна в історії, px (лише в історії): від 448 Моті ліворуч, вужче — над аркушем.",
    },
    mood: { control: "inline-radio", options: ["listening", "confused", "party", "asleep"] },
    title: { control: "text" },
    path: { control: "text" },
    mochi: { control: "text" },
    maxHeight: { control: "number" },
    closeOnly: { control: "boolean" },
    children: { control: false },
    onClose: { control: false },
    onMinimize: { control: false },
    titleAs: { control: false },
  },
  args: {
    width: 640,
    title: "my_story.exe",
    path: "hello > my story",
    mood: "listening",
    mochi: "Ooh, this one is the longest file!",
    maxHeight: 240,
    closeOnly: false,
    onClose: fn(),
    onMinimize: fn(),
    children: (
      <>
        <p>
          I’m Alisa, or Xiao. I came to design from food service, with a detour through architecture
          school.
        </p>
        <p>Five years of writing novels taught me to dig into a problem until I understand the person inside it.</p>
        <p>So I make things pretty and easy, and a little bit spooky.</p>
      </>
    ),
  },
  render: ({ width, ...args }) => (
    <div style={{ width }}>
      <MochiWindow {...args} />
    </div>
  ),
  decorators: [
    (Story) => (
      <div className="bg-canvas p-8">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
