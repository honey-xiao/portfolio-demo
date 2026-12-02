import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SpeechBubble } from "./SpeechBubble";

const description = `
**Що це.** Піксельна хмаринка з реплікою зайця. На першому екрані в ній позиціонування: хто я і що проєктую. Малюється в коді з квадратиків, тому розмір можна міняти, а текст лишається справжнім (його читають пошук і екранні читачі).

**Параметри.**
- \`children\` — текст репліки (обовʼязковий); у \`chat\` — будь-який вміст (текст, список, посилання).
- \`layout\` — \`fixed\` (за замовчуванням) або \`chat\`.
- \`tailSide\` — звідки хвостик у \`chat\`, з боку того, хто говорить: \`left\` (за замовчуванням, Моті в chat.exe), \`right\` (заєць в info.exe на «столі»), \`bottom\` — з середини низу (заєць під хмаринкою на телефоні й планшеті).
- \`cols\` — ширина тіла в піксель-арт пікселях, за замовчуванням 39 (лише \`fixed\`).
- \`rows\` — висота тіла, за замовчуванням 12, хвостик звисає ще на 3 (лише \`fixed\`).
- \`tail\` — стовпчик, з якого починається хвостик, за замовчуванням 34 (лише \`fixed\`).
- \`pixel\` — розмір одного піксель-арт пікселя на екрані: за замовчуванням 11 у \`fixed\`, 3 у \`chat\` (порожнє поле в Controls — значення за замовчуванням).

**Варіанти і стани.** Інтерактивних станів немає.
- \`fixed\` — велика хмаринка заданого розміру з хвостиком униз-праворуч (на сайті зараз не використовується). Текст не має виходити за межі — якщо не вміщається, збільште \`cols\` або \`rows\`.
- \`chat\` — тонка піксельна рамка, розмір за вмістом, хвостик до того, хто говорить (\`tailSide\`: збоку внизу або з середини низу); відступи всередині 3 і 2. Так говорять і заєць в info.exe, і Моті в chat.exe.

**Токени.** \`accent\` (контур), \`line\` (заливка), \`ink\` (текст), \`font-sans\`, \`text-body\`.

**Коли використовувати.** Репліка маскота: позиціонування в info.exe, відповіді Моті в чаті (\`chat\`).

**Коли ні.** Довгі тексти (більше 3–5 рядків) і звичайні абзаци.

**Як брати в код.**
\`\`\`tsx
import { SpeechBubble } from "@/components/SpeechBubble/SpeechBubble";

<SpeechBubble layout="chat" tailSide="right">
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
    tailSide: { control: "select", options: ["left", "right", "bottom"] },
    cols: { control: { type: "range", min: 20, max: 60, step: 1 } },
    rows: { control: { type: "range", min: 8, max: 20, step: 1 } },
    tail: { control: { type: "range", min: 3, max: 55, step: 1 } },
    pixel: { control: { type: "range", min: 2, max: 16, step: 1 } },
  },
  args: {
    children:
      "Hi! I’m Alisa, or Xiao — a UI/UX designer. I make websites and mobile apps that are pretty, easy to use and just a little bit spooky. Don’t worry, I only bite bad UX.",
    layout: "chat",
    tailSide: "right",
    cols: 39,
    rows: 12,
    tail: 34,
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
