import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChatMascot } from "./ChatMascot";

const description = `
**Що це.** Моті (Mochi) — зверушка вікна \`chat.exe\`, піксельний персонаж Аліси (з Figma), одна й та сама зверушка в чотирьох настроях. Відповідає людині в чаті контактів.

**Параметри.**
- \`mood\` — настрій, за замовчуванням \`"listening"\`.
- \`width\` — ширина на екрані в px, за замовчуванням 64; висота пропорційна.

**Варіанти і стани.**
- \`listening\` — очі \`><\`: радіє гостю й слухає (привітання, людина пише).
- \`confused\` — великі круглі очі, бровка й вушко загнуті: смятіння, нерозуміння (помилка у формі чи відправці).
- \`party\` — святковий ковпак і дуделка: заявку надіслано.
- \`asleep\` — нічний ковпак, очі закриті: довго нічого не відбувається. Над головою по черзі спливають дві піксельні «Z» (\`animate-z-doze\` — повільно, щоб не відволікати від форми; вимикається при «зменшеному русі»); сама зверушка не рухається.
Усі настрої в однаковому кадрі, тож при зміні настрою зверушка не стрибає. Декоративна (\`aria-hidden\`): що сталося, каже текст повідомлення поруч.

**Токени.** \`ink\` (контур, «Z»), \`line\` (усе, що обведено контуром), \`animate-z-doze\` з \`motion-reduce:animate-none\`. Малюнок — SVG-силуети (CSS-маска), кольорів у файлах немає.

**Коли використовувати.** Лише в чаті контактів (ChatWindow), поруч із повідомленнями зверушки.

**Коли ні.** Маскот першого екрана — це живий заєць WatchingBunny. Як іконка чи декор деінде — ні.

**Як брати в код.**
\`\`\`tsx
import { ChatMascot } from "@/components/ChatMascot/ChatMascot";

<ChatMascot mood="confused" width={56} />
\`\`\`
`;

const meta = {
  title: "Components/ChatMascot",
  component: ChatMascot,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    mood: { control: "select", options: ["listening", "confused", "party", "asleep"] },
    width: { control: { type: "range", min: 32, max: 260, step: 4 } },
  },
  args: { mood: "listening", width: 128 },
  decorators: [
    (Story) => (
      <div className="bg-surface p-8">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatMascot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
