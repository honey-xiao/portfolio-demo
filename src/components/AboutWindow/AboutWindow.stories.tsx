import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import avatar from "@/assets/about/avatar.svg";
import avatarBlink from "@/assets/about/avatar-blink.svg";
import { AboutWindow } from "./AboutWindow";

const description = `
**Що це.** Вікно «Про мене» у стилі вікна властивостей Windows 98 (\`Alisa.exe — Properties\`). На першому екрані відкривається кнопкою «About me» через менеджер вікон (адреса \`/#about\`).

**Параметри.**
- \`facts\` — коротка анкета: пари «поле — значення» (Type, Makes, Lives in, Speaks, Status), обовʼязкова.
- \`tools\` — інструменти: назва, піксельна іконка 32×32 (\`icon\`) і кольорові шари поверх (\`layers\`); без іконки — пунктирна заглушка. Обовʼязкові.
- \`children\` — абзац про себе, 3–4 речення.
- \`avatar\` — піксельний аватар (квадрат); без нього — заглушка «avatar.png».
- \`avatarBlink\` — кадр «очі закриті» того самого розміру, що й аватар (лише клітинки очей); з ним аватар кліпає.
- \`avatarAlt\` — підпис аватара для екранних читачів.
- \`title\` — назва в заголовку, за замовчуванням \`Alisa.exe — Properties\`; на телефоні коротка (\`Alisa.exe\`), щоб уміститися в рядок.
- \`onClose\` — закриття вікна хрестиком.

**Варіанти і стани.** Розкладка залежить від ширини самого вікна (container queries), а не екрана:
- вужче ~450px — колонкою: інструменти сіткою 2×2, аватар, анкета, текст;
- ширше — інструменти колонкою ліворуч, праворуч аватар, анкета й текст;
- від ~510px — аватар і анкета поруч, як у макеті, однакової висоти: низ рамки аватара й темної анкети на одній лінії.
Аватар живий: «дихає» (\`animate-breathe\`) і час від часу кліпає двічі (\`animate-blink\` на кадрі \`avatarBlink\`); при «зменшеному русі» стоїть нерухомо.
Кожна зона має свій «рельєф», як у справжньому вікні Windows 98:
- інструменти — опуклі плитки з фаскою (\`shadow-bevel\`), як палітра в Paint; від сусідніх зон відділені лінією \`line\`; іконки — SVG-силуети (CSS-маска), кольори — токени: сама іконка \`accent\`, шари \`layers\` поверх — свої рожеві токени (\`ink\`, \`ink-muted\`, \`accent\`): очі в AI-assisted design — \`ink\`, пʼять фігур Figma — різними відтінками, як кольори оригінального логотипа, сусідні фігури завжди різні; підпис під іконкою переноситься по словах, як на робочому столі Windows («AI-assisted / design»);
- аватар — у втиснутій рамці (\`shadow-bevel-pressed\`) на маленькому «екрані», як в info.exe, з відступом 4 від країв;
- анкета — темний втиснутий блок у стилі cmd.exe: рядок \`C:\\Alisa> properties\` і поля \`> type:\`;
- текст — просто на тілі вікна під розділювачем.
Без \`avatar\` і без іконок інструментів — заглушки (поки Аліса малює піксель-арт). Наведення на вікно — суцільна рамка \`accent\`, фокус усередині (Tab на хрестик) — пунктирна рамка \`accent\` (стани самого Window, як у всіх вікон). Плитки інструментів не натискаються. Хрестик фокусується з клавіатури, коли є \`onClose\`.

**Токени.** Усі токени Window розміру \`lg\`; \`canvas\` + \`shadow-bevel\` (плитки інструментів), \`accent\`, \`ink\`, \`ink-muted\` (іконки інструментів і їхні шари), \`canvas\` + \`shadow-bevel-pressed\` (рамка аватара), \`line\` → \`canvas\` (градієнт «екрана»), \`ink\` + \`line\` + \`shadow-bevel-pressed\` (анкета), \`line\` (розділювачі), \`ink\` (текст і підписи на \`surface\`), \`ink-muted\` (заглушка іконки), \`font-mono\` + \`text-body\` / \`text-caption\` (анкета, підписи), \`font-sans\` + \`text-body\` (текст), \`aspect-portrait\` (аватар), \`animate-breathe\` і \`animate-blink\` з \`motion-reduce:animate-none\` (аватар), відступи 2, 3, 4.

**Коли використовувати.** Один раз — вікно «About me» на першому екрані.

**Коли ні.** Картка проєкту (це ProjectWindow), контакт (Terminal), довга біографія — тексту не більше 3–4 речень.

**Як брати в код.**
\`\`\`tsx
import { AboutWindow } from "@/components/AboutWindow/AboutWindow";

<AboutWindow
  facts={[{ label: "Type", value: "UI/UX designer" }]}
  tools={[{ label: "Figma" }, { label: "FigJam" }]}
  onClose={() => wm.close("about")}
>
  I'm Alisa, or Xiao…
</AboutWindow>
\`\`\`
`;

const meta = {
  title: "Components/AboutWindow",
  component: AboutWindow,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    title: { control: "text" },
    facts: { control: "object" },
    tools: { control: "object" },
    children: { control: "text" },
    avatar: { control: false },
    avatarBlink: { control: false },
    avatarAlt: { control: "text" },
    onClose: { control: false },
  },
  args: {
    title: "Alisa.exe — Properties",
    avatar,
    avatarBlink,
    facts: [
      { label: "Type", value: "UI/UX designer" },
      { label: "Makes", value: "Websites, mobile apps" },
      { label: "Lives in", value: "Bratislava" },
      { label: "Speaks", value: "Ukrainian, English, Slovak" },
      { label: "Status", value: "Open to full-time" },
    ],
    tools: [{ label: "Figma" }, { label: "FigJam" }, { label: "AI-assisted design" }, { label: "Pixel illustration" }],
    children:
      "I'm Alisa, or Xiao. I came to design from food service, with a detour through architecture school. Five years of writing novels taught me to dig into a problem until I understand the person inside it.",
    onClose: fn(),
  },
  decorators: [
    (Story) => (
      <div className="bg-canvas p-8">
        {/* story frame only: the window width on the desktop hero */}
        <div style={{ maxWidth: 676 }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof AboutWindow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
