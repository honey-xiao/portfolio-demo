import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { ChatWindow, type ChatWindowProps } from "./ChatWindow";

const description = `
**Що це.** Вікно \`chat.exe\` — форма заявки (Name, Email, Message) у вигляді переписки зі зверушкою Аліси Моті (Mochi). Відкривається кнопкою «Contacts» і рядком «[ Send message ]» у cmd.exe через менеджер вікон (адреса \`/#contact\`).

**Параметри.**
- \`onSend\` — надіслати заявку (обовʼязковий): отримує вже перевірені й обрізані від пробілів дані \`{ name, email, message }\`. Відхилений Promise — збій відправки.
- \`sentText\` — відповідь зверушки після відправки, за замовчуванням «Thanks, {name}! Got your message — Alisa will reply within 1 working day.».
- \`title\` — «chat.exe».
- \`onClose\` — закриття хрестиком.
- \`sleepAfter\` — через скільки мс без дій зверушка засинає, 30000.
- \`maxHeight\` — найбільша висота «екрана» чату в px; вище переписка й форма прокручуються всередині вікна (на «столі» сайту — 860, бо «стіл» обрізає все нижче свого краю). Без значення вікно росте разом із вмістом.

**Як працює (правила курсу для форм).**
1. Вікно відкривається з привітанням зверушки; під ним форма: «All fields are required.», три поля з мітками над ними (TextField), кнопка «Send request». Плейсхолдерів і кнопки «Очистити» немає; ліміт повідомлення написано під міткою наперед.
2. Перевірка — лише після натискання кнопки. Є помилки: зверушка розгублена, і її відповідь і є зведенням (ErrorSummary \`bubble\`, бере фокус): «Almost there — N fields need a fix:» і посилання на поля. Біля кожного поля — той самий текст, рамка \`danger\` та іконка «!»; введене не стирається. Живе лише найновіше зведення, старі відповіді лишаються простим текстом. Тексти самих помилок — без жартів (GOV.UK).
3. Усе правильно: форма стає повідомленням людини в переписці (імʼя й пошта підписом, текст — пузирем \`accent\`), зверушка в святковому ковпаку дякує на імʼя. Кнопка «Write another message» повертає чисту форму.
4. Збій відправки: над формою «Your request wasn’t sent. Check your connection and send it again», введене на місці, зверушка розгублена.
5. Перед кожною відповіддю зверушка «друкує» (• • •); при «зменшеному русі» відповідь одразу. Довго без дій — засинає в нічному ковпаку (над головою повільно спливають «Z»), будь-яка дія будить: прокидається в тому ж настрої — розгубленою, якщо у формі лишились помилки, інакше радісною. Після успішної відправки не засинає.
Перевірки й тексти помилок живуть у \`src/lib/contact.ts\` — їх же використає сервер (заняття 8).

**Варіанти і стани.** Форма → помилки → надіслано; збій відправки; зверушка: \`listening\`, \`confused\`, \`party\`, \`asleep\`. Перемикач \`sendResult\` в історії вибирає, чим закінчиться відправка.

**Токени.** Усі токени Window \`md\`; \`line\` → \`canvas\` (градієнт «екрана», як в info.exe, з тими ж хмаринками й зірочками поверх) + \`shadow-bevel-pressed\`; пузир зверушки — піксельна хмаринка SpeechBubble \`chat\` (контур \`accent\`, заливка \`line\`, текст \`ink\`, хвостик до зверушки); пузир людини — \`accent\`, текст \`on-accent\`; форма — \`surface\` + \`shadow-bevel\` (підкладка тримає контраст тексту над хмаринками), текст \`ink\`; \`danger\` (збій відправки), \`font-sans\` + \`text-body\`, \`font-mono\` + \`text-caption\` (підпис), \`animate-caret\` з \`motion-reduce:animate-none\` («друкує»), відступи 2, 3, 4.

**Коли використовувати.** Один раз — вікно контактів на першому екрані.

**Коли ні.** Інші форми (їх немає); простий контакт без форми — це Terminal.

**Як брати в код.**
\`\`\`tsx
import { ChatWindow } from "@/components/ChatWindow/ChatWindow";

<ChatWindow onSend={sendRequest} onClose={() => wm.close("contact")} />
\`\`\`
`;

type StoryArgs = ChatWindowProps & { sendResult: "success" | "failure" };

const meta = {
  title: "Components/ChatWindow",
  component: ChatWindow,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    sendResult: {
      control: "select",
      options: ["success", "failure"],
      description: "Чим закінчиться відправка (лише в історії).",
    },
    title: { control: "text" },
    sleepAfter: { control: "number" },
    maxHeight: { control: "number" },
    sentText: { control: false },
    onClose: { control: false },
    onSend: { control: false },
  },
  args: { sendResult: "success", title: "chat.exe", sleepAfter: 30000, onClose: fn(), onSend: fn() },
  // Story-only sending: half a second, then success or a failure.
  render: ({ sendResult, ...args }) => (
    <ChatWindow
      key={`${sendResult}-${args.sleepAfter}`}
      {...args}
      onSend={() =>
        new Promise<void>((resolve, reject) =>
          setTimeout(() => (sendResult === "success" ? resolve() : reject(new Error("offline"))), 500),
        )
      }
    />
  ),
  decorators: [
    (Story) => (
      <div className="bg-canvas p-8">
        {/* story frame only: the window width on the desktop hero */}
        <div style={{ maxWidth: 440 }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
