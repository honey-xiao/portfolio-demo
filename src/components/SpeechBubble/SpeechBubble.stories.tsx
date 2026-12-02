import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SpeechBubble } from "./SpeechBubble";

const description = `
**Що це.** Піксельна хмаринка з реплікою зайця. На першому екрані в ній позиціонування: хто я і що проєктую. Малюється в коді з квадратиків, тому розмір можна міняти, а текст лишається справжнім (його читають пошук і екранні читачі).

**Параметри.**
- \`children\` — текст репліки (обовʼязковий); у \`chat\` — будь-який вміст (текст, список, посилання).
- \`layout\` — \`fixed\` (за замовчуванням) або \`chat\`.
- \`cols\` — ширина тіла в піксель-арт пікселях, за замовчуванням 39 (лише \`fixed\`).
- \`rows\` — висота тіла, за замовчуванням 12, хвостик звисає ще на 3 (лише \`fixed\`).
- \`tail\` — стовпчик, з якого починається хвостик, за замовчуванням 34 (лише \`fixed\`).
- \`pixel\` — розмір одного піксель-арт пікселя на екрані: за замовчуванням 11 у \`fixed\`, 3 у \`chat\`.

**Варіанти і стани.** Інтерактивних станів немає.
- \`fixed\` — хмаринка заданого розміру з хвостиком униз-праворуч (info.exe). Текст не має виходити за межі — якщо не вміщається, збільште \`cols\` або \`rows\`.
- \`chat\` — репліка в переписці (chat.exe): той самий ступінчастий контур, але розмір за вмістом, хвостик ліворуч унизу — до того, хто говорить; відступи всередині 3 і 2.

**Токени.** \`accent\` (контур), \`line\` (заливка), \`ink\` (текст), \`font-sans\`, \`text-body\`.

**Коли використовувати.** Репліка маскота: позиціонування, короткі підказки (\`fixed\`); відповіді зверушки в чаті (\`chat\`).

**Коли ні.** Довгі тексти (більше 3–5 рядків) і звичайні абзаци.

**Як брати в код.**
\`\`\`tsx
import { SpeechBubble } from "@/components/SpeechBubble/SpeechBubble";

<SpeechBubble cols={39} rows={12} tail={34} pixel={11}>
  Hi! I’m Alisa, or Xiao…
</SpeechBubble>
\`\`\`
`;

const meta = {
  title: "Components/SpeechBubble",
  component: SpeechBubble,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    children: { control: "text" },
    layout: { control: "select", options: ["fixed", "chat"] },
    cols: { control: { type: "range", min: 20, max: 60, step: 1 } },
    rows: { control: { type: "range", min: 8, max: 20, step: 1 } },
    tail: { control: { type: "range", min: 3, max: 55, step: 1 } },
    pixel: { control: { type: "range", min: 2, max: 16, step: 1 } },
  },
  args: {
    children:
      "Hi! I’m Alisa, or Xiao — a UI/UX designer. I make websites and mobile apps that are pretty, easy to use and just a little bit spooky. Don’t worry, I only bite bad UX.",
    layout: "fixed",
    cols: 39,
    rows: 12,
    tail: 34,
    pixel: 11,
  },
  decorators: [
    (Story) => (
      <div className="bg-canvas p-8">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SpeechBubble>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
