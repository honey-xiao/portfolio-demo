import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TextField, type TextFieldProps } from "./TextField";

const description = `
**Що це.** Поле форми в стилі Windows 98 для форми заявки (Name, Email, Message): втиснуте поле з міткою над ним, підказкою з вимогами й станом помилки. Побудоване за правилами курсу (NN/g, W3C, GOV.UK).

**Параметри.**
- \`label\` — мітка над полем, обовʼязкова. Клік по ній ставить курсор у поле.
- \`name\` — імʼя поля у формі, обовʼязкове.
- \`id\` — за замовчуванням дорівнює \`name\`; на нього веде посилання зі зведення помилок (ErrorSummary).
- \`type\` — \`"text"\` (за замовчуванням) або \`"email"\` (на телефоні клавіатура з @).
- \`multiline\` — \`false\`; \`true\` дає багаторядкове поле для повідомлення, висота — \`rows\` (5).
- \`hint\` — вимоги до формату наперед, під полем: «Up to 1000 characters». Видно, поки в полі немає помилки; з помилкою її місце займає текст помилки над полем.
- \`error\` — текст помилки; є текст — поле в стані помилки.
- \`optional\` — \`false\`; \`true\` додає до мітки «(optional)».
- \`defaultValue\` або \`value\` + \`onChange\` — значення поля.
- \`autoComplete\` — \`name\`, \`email\` для автозаповнення.
- \`disabled\` — \`false\`.

**Варіанти і стани.** Рамка поля темнішає при наведенні плавно, за 200 мс; контур фокусу зʼявляється одразу.
- Звичайне: заливка \`line\`, рамка \`ink-muted\`, втиснута фаска \`shadow-bevel-pressed\`.
- Наведення: рамка \`ink\`.
- Фокус з клавіатури: пунктирний контур \`accent\`.
- Помилка: рамка \`danger\`, над полем піксельна іконка «!» і текст помилки кольору \`danger\`; колір — не єдиний сигнал. Поле має \`aria-invalid\` і \`aria-describedby\` на підказку й помилку, тож скрінрідер, перейшовши в поле, читає, що не так. Перед текстом прихований префікс «Error:».
- Недоступне: заливка \`canvas\`, текст \`ink-muted\`, без фаски, курсор «заборонено».
- Однорядкове / багаторядкове (\`multiline\`, розтягується вниз).
Плейсхолдера немає навмисно: підказка всередині поля зникає, щойно людина починає писати. Замість \`required\` стоїть \`aria-required\`, щоб браузер не показував власних спливних підказок — помилки показує форма.

**Токени.** \`line\` (заливка), \`ink-muted\` (рамка), \`ink\` (рамка при наведенні, текст, мітка, підказка), \`accent\` (фокус), \`danger\` (рамка, іконка й текст помилки), \`canvas\` (недоступне), \`shadow-bevel-pressed\`, \`rounded-control\`, \`font-sans\` + \`text-body\` (мітка, поле, помилка), \`font-mono\` + \`text-caption\` (підказка), відступи 2, 3.

**Коли використовувати.** Будь-яке поле введення на сайті: форма заявки в чаті контактів.

**Коли ні.** Пошук чи фільтри (їх на сайті немає); вибір із варіантів — це не текстове поле.

**Тексти помилок** (правила GOV.UK): що сталося і як виправити, слова з мітки, окремий текст на кожну проблему, без «please», «sorry», «oops», «invalid» і звинувачень. Порожнє поле — «Enter your email»; порушене правило — «Enter your email in the format name@example.com», «Your message must be 1000 characters or fewer».

**Як брати в код.**
\`\`\`tsx
import { TextField } from "@/components/TextField/TextField";

<form noValidate onSubmit={…}>
  <TextField label="Your name" name="name" autoComplete="name" error={errors.name} />
  <TextField label="Your email" name="email" type="email" autoComplete="email" error={errors.email} />
  <TextField label="Your message" name="message" multiline hint="Up to 1000 characters" error={errors.message} />
</form>
\`\`\`
`;

/** Story-only switches: the error is shown when `invalid` is on. */
type StoryArgs = TextFieldProps & { invalid: boolean };

const meta = {
  title: "Components/TextField",
  component: TextField,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    label: { control: "text" },
    name: { control: "text" },
    type: { control: "select", options: ["text", "email"] },
    multiline: { control: "boolean" },
    rows: { control: "number" },
    hint: { control: "text" },
    invalid: { control: "boolean", description: "Показати стан помилки (лише в історії)." },
    error: { control: "text" },
    optional: { control: "boolean" },
    defaultValue: { control: "text" },
    disabled: { control: "boolean" },
    autoComplete: { control: "text" },
    id: { control: false },
    value: { control: false },
    onChange: { control: false },
  },
  args: {
    label: "Your email",
    name: "email",
    type: "email",
    multiline: false,
    rows: 5,
    hint: "",
    invalid: false,
    error: "Enter your email in the format name@example.com",
    optional: false,
    defaultValue: "",
    disabled: false,
    autoComplete: "email",
  },
  // `key` redraws the field when the value changes in Controls.
  render: ({ invalid, error, ...args }) => (
    <TextField key={`${args.defaultValue}-${args.multiline}`} {...args} error={invalid ? error : undefined} />
  ),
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
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
