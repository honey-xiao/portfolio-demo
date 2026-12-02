import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TextField } from "@/components/TextField/TextField";
import { ErrorSummary } from "./ErrorSummary";

const description = `
**Що це.** Зведення помилок над формою: заголовок з піксельною іконкою «!» і список того, що треба виправити. Кожен пункт — посилання: клік ставить курсор у поле з проблемою. За правилами курсу (GOV.UK): перевірка після натискання кнопки, усі проблеми видно разом.

**Параметри.**
- \`errors\` — список \`{ fieldId, message }\` у порядку полів; \`fieldId\` — \`id\` поля TextField, \`message\` — той самий текст, що й біля поля. Порожній список — зведення не показується.
- \`title\` — заголовок, за замовчуванням «Fix these fields:».
- \`variant\` — \`box\` (за замовчуванням) або \`bubble\`.

**Варіанти і стани.**
- Немає помилок — нічого не рендериться.
- \`box\` — окрема рамка над формою: рамка \`danger\` на заливці \`canvas\`, заголовок і посилання кольору \`danger\`.
- \`bubble\` — репліка зверушки в chat.exe: рамка \`accent\` на заливці \`line\`, як інші її повідомлення; заголовок — її слова кольору \`ink\`, іконка й посилання \`danger\`. Так зведення не дублює відповідь зверушки.
- Поява: зведення одразу отримує фокус (пунктирний контур \`accent\`) і має \`role="alert"\` — скрінрідер читає його першим. Новий список (наступне натискання кнопки) — фокус знову сюди.
- Посилання: підкреслені; наведення — без підкреслення; фокус — пунктир \`accent\`. Клік фокусує поле й прокручує до нього, адреса сторінки не змінюється (сайт використовує \`/#<id>\` для вікон).

**Токени.** \`danger\` (рамка, іконка, текст), \`canvas\` (заливка), \`accent\` (фокус), \`rounded-control\`, \`font-sans\` + \`text-lead\` (заголовок) і \`text-body\` (пункти), відступи 2, 3, 4; у \`bubble\` — \`accent\` (рамка), \`line\` (заливка), \`ink\` + \`text-body\` (заголовок).

**Коли використовувати.** Над формою, після натискання кнопки, якщо хоч одне поле з помилкою. Разом із помилками біля полів (TextField \`error\`), не замість них. У чаті (ChatWindow) — \`bubble\` як відповідь зверушки над формою.

**Коли ні.** Для збою відправки, коли поля правильні (напр. немає звʼязку) — це окреме повідомлення форми, не зведення полів. Для перевірки під час введення — курс перевіряє лише після кнопки.

**Як брати в код.**
\`\`\`tsx
import { ErrorSummary } from "@/components/ErrorSummary/ErrorSummary";

<ErrorSummary
  errors={[
    { fieldId: "name", message: "Enter your name" },
    { fieldId: "email", message: "Enter your email in the format name@example.com" },
  ]}
/>
\`\`\`
`;

const meta = {
  title: "Components/ErrorSummary",
  component: ErrorSummary,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    title: { control: "text" },
    errors: { control: "object" },
    variant: { control: "select", options: ["box", "bubble"] },
  },
  args: {
    title: "Fix these fields:",
    variant: "box",
    errors: [
      { fieldId: "story-name", message: "Enter your name" },
      { fieldId: "story-email", message: "Enter your email in the format name@example.com" },
      { fieldId: "story-message", message: "Your message must be 1000 characters or fewer" },
    ],
  },
  // The fields below show where the links lead; their errors are the same texts.
  render: (args) => {
    const errorOf = (id: string) => args.errors.find((e) => e.fieldId === id)?.message;
    return (
      <div className="flex flex-col gap-6">
        <ErrorSummary {...args} />
        <TextField label="Your name" name="name" id="story-name" error={errorOf("story-name")} />
        <TextField label="Your email" name="email" id="story-email" type="email" error={errorOf("story-email")} />
        <TextField
          label="Your message"
          name="message"
          id="story-message"
          multiline
          hint="Up to 1000 characters"
          error={errorOf("story-message")}
        />
      </div>
    );
  },
  decorators: [
    (Story) => (
      <div className="bg-surface p-8">
        {/* story frame only: about the width of the chat window */}
        <div style={{ maxWidth: 420 }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof ErrorSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
