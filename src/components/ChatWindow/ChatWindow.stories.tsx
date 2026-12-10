import { useEffect, useRef, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { CONTACT_TRAP } from "@/lib/contact";
import { ChatWindow, type ChatWindowProps } from "./ChatWindow";

const description = `
**Що це.** Вікно \`chat.exe\` — форма заявки (Name, Email, Message) у вигляді переписки зі зверушкою Аліси Моті (Mochi). Відкривається кнопкою «Write me» і рядком «[ Send message ]» у cmd.exe через менеджер вікон (адреса \`/#contact\`).

**Параметри.**
- \`onSend\` — надіслати заявку (обовʼязковий): отримує вже перевірені й обрізані від пробілів дані \`{ name, email, message }\`. Відхилений Promise — збій відправки.
- \`sentText\` — відповідь зверушки після відправки, за замовчуванням «Thanks, {name}! Got your message — Alisa will reply within 1 working day.».
- \`failedText\` — текст над формою, коли відправка не вдалася, за замовчуванням «Your request wasn’t sent. Try again or write to Alisa directly». На сайті — з адресою пошти Аліси.
- \`title\` — «chat.exe».
- \`onClose\` — закриття хрестиком.
- \`maximizeHref\` — адреса повної сторінки: «□» відкриває її (на «столі» сайту — \`/contact\`).
- \`onMinimize\` — згортання в панель задач («_»); на «столі» сайту введене у формі при цьому не зникає.
- \`sleepAfter\` — через скільки мс без дій зверушка засинає, 30000.
- \`maxHeight\` — найбільша висота «екрана» чату в px; вище переписка й форма прокручуються всередині вікна (на «столі» сайту — 860, бо «стіл» обрізає все нижче свого краю). Без значення вікно росте разом із вмістом.

**Як працює (правила курсу для форм).**
1. Вікно відкривається з привітанням зверушки; під ним форма: «All fields are required.», три поля з мітками над ними (TextField), кнопка «Send request». Плейсхолдерів і кнопки «Очистити» немає; ліміт повідомлення («Up to 1000 characters») — під полем, поки в полі немає помилки. Поки заявка надсилається, кнопка пише «Sending…» і не натискається (Button \`busy\`), а скрінрідер чує «Sending your request…»; подвійне натискання надсилає одну заявку.
2. Перевірка — лише після натискання кнопки. Є помилки: зверушка розгублена, і її відповідь і є зведенням (ErrorSummary \`bubble\`, бере фокус): «Almost there — N fields need a fix:» і посилання на поля. Біля кожного поля — той самий текст, рамка \`danger\` та іконка «!»; введене не стирається. Живе лише найновіше зведення, старі відповіді лишаються простим текстом. Тексти самих помилок — без жартів (GOV.UK).
3. Усе правильно: форма стає повідомленням людини в переписці (імʼя й пошта підписом, текст — пузирем \`accent\`), зверушка в святковому ковпаку дякує на імʼя. Кнопка «Write another message» повертає чисту форму.
4. Збій відправки (будь-який: немає ключа, виняток, помилка від Resend): над формою текст \`failedText\`, введене на місці, зверушка розгублена, успіху немає.
5. Перед кожною відповіддю зверушка «друкує» (• • •); при «зменшеному русі» відповідь одразу. Довго без дій — засинає в нічному ковпаку (над головою повільно спливають «Z»), будь-яка дія будить: прокидається в тому ж настрої — розгубленою, якщо у формі лишились помилки, інакше радісною. Після успішної відправки не засинає.
6. Пастка для ботів (honeypot): у формі є ще одне поле \`aux_field\` з міткою «Leave this field empty». Людина його не бачить (\`sr-only\`), клавішею Tab туди не потрапити (\`tabIndex={-1}\`), скрінрідер його пропускає (\`aria-hidden\`), автозаповнення вимкнене, а назва нейтральна — не схожа на жодне поле контактів, щоб браузер не підставив туди дані відвідувача. Бот заповнює все, що бачить у коді; якщо пастка заповнена, вікно поводиться точно як після успіху (подяка, святковий ковпак), але \`onSend\` не викликається — бот не дізнається, що його впіймали.

Перевірки, тексти помилок і пастка (\`CONTACT_TRAP\`, \`isTrapped\`) живуть у \`src/lib/contact.ts\` — їх же використовує серверна функція \`src/lib/sendContact.ts\`, яка надсилає лист через Resend: заповнена пастка — відповідь як на успіх, але лист не надсилається.

**Варіанти і стани.** Як усі вікна (стани Window): наведення — суцільна рамка \`accent\`, фокус усередині (поле чи кнопка) — пунктирна. Форма → помилки → надіслано; збій відправки; зверушка: \`listening\`, \`confused\`, \`party\`, \`asleep\`. Перемикач \`sendResult\` в історії вибирає, чим закінчиться відправка; \`trapFilled\` заповнює пастку, як бот: після «Send request» — звичайна подяка, але в панелі Actions немає виклику \`onSend\`.

**Токени.** Усі токени Window \`md\`; \`line\` → \`canvas\` (градієнт «екрана», як в info.exe, з тими ж хмаринками й зірочками поверх) + \`shadow-bevel-pressed\`; пузир зверушки — піксельна хмаринка SpeechBubble \`chat\` (контур \`accent\`, заливка \`line\`, текст \`ink\`, хвостик до зверушки); пузир людини — \`accent\`, текст \`on-accent\`; форма — \`surface\` + \`shadow-bevel\` (підкладка тримає контраст тексту над хмаринками), текст \`ink\`; \`danger\` (збій відправки), \`font-sans\` + \`text-body\`, \`font-mono\` + \`text-caption\` (підпис), \`animate-caret\` з \`motion-reduce:animate-none\` («друкує»), відступи 2, 3, 4.

**Коли використовувати.** Один раз — вікно контактів на першому екрані.

**Коли ні.** Інші форми (їх немає); простий контакт без форми — це Terminal.

**Як брати в код.**
\`\`\`tsx
import { ChatWindow } from "@/components/ChatWindow/ChatWindow";

<ChatWindow onSend={sendRequest} onClose={() => wm.close("contact")} />
\`\`\`
`;

type StoryArgs = ChatWindowProps & {
  sendResult: "success" | "failure";
  trapFilled: boolean;
};

/** Story-only: fills the hidden bot trap the way a bot would. */
function WithTrap({ filled, children }: { filled: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const trap = ref.current?.querySelector<HTMLInputElement>(`input[name="${CONTACT_TRAP}"]`);
    if (trap) trap.value = filled ? "I am a bot" : "";
  });
  return <div ref={ref}>{children}</div>;
}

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
    trapFilled: {
      control: "boolean",
      description: "Заповнити пастку для ботів, як бот (лише в історії).",
    },
    title: { control: "text" },
    failedText: { control: "text" },
    sleepAfter: { control: "number" },
    maxHeight: { control: "number" },
    sentText: { control: false },
    onClose: { control: false },
    onSend: { control: false },
  },
  args: { sendResult: "success", trapFilled: false, title: "chat.exe", sleepAfter: 30000, onClose: fn(), onSend: fn() },
  // Story-only sending: half a second, then success or a failure.
  render: ({ sendResult, trapFilled, ...args }) => (
    <WithTrap filled={trapFilled}>
      <ChatWindow
        key={`${sendResult}-${args.sleepAfter}`}
        {...args}
        onSend={(data) => {
          args.onSend(data);
          return new Promise<void>((resolve, reject) =>
            setTimeout(() => (sendResult === "success" ? resolve() : reject(new Error("offline"))), 500),
          );
        }}
      />
    </WithTrap>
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
