import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
// Imported, not by address: Storybook serves no public folder (see .storybook/main.ts).
import folioCover from "../../../public/images/work/folio/cover.jpg";
import { ProjectWindow, type ProjectWindowProps } from "./ProjectWindow";

type StoryArgs = ProjectWindowProps & { width: number };

const description = `
**Що це.** Картка кейса у вигляді вікна ретро-ОС: обкладинка ліворуч, текст праворуч. На першому екрані такі вікна «вилітають» з папок info.exe або всі разом з кнопки «My projects»; на сторінці /work вони стоять списком. Дані беруться з адмінки (Keystatic).

**Параметри.**
- \`title\` — назва файлу проєкту: LorryDesk.exe, Folio.app, VSL.app (обовʼязкова).
- \`heading\` — назва кейса, «що зроблено». Без неї картка починається з рядка \`meta\`.
- \`meta\` — дрібний рядок: роль і рік або тип продукту (обовʼязковий).
- \`tags\` — 1–3 короткі підписи в рамці.
- \`cover\` — обкладинка: адреса картинки і її опис (alt).
- \`description\` — 1–2 речення: що за продукт і моя роль (обовʼязковий).
- \`kind\` — \`"web"\` (за замовчуванням, іконка монітора) або \`"mobile"\` (іконка телефона); видно, лише коли немає обкладинки.
- \`href\` — сторінка кейса: туди ведуть «View», «Wanna see» і «□» у заголовку. Без адреси обидві кнопки недоступні (Button \`disabled\`) з поясненням «The case study page is coming soon.» — так на сайті в проєктів, чий кейс ще не написаний.
- \`onClose\` — закриття вікна хрестиком; \`onMinimize\` — згортання; \`closeOnly\` — лише хрестик.

**Варіанти і стани.** З обкладинкою або з іконкою \`web\` / \`mobile\`; зі сторінкою або «coming soon» (очисти \`href\`). Розкладка — за шириною самого вікна: вужче 448px обкладинка стоїть над текстом (перемикач \`width\` в історії). Наведення на картку — суцільна рамка \`accent\`; фокус усередині картки (Tab до кнопки чи хрестика) — пунктирна рамка \`accent\` (стани самого Window, однакові для всіх вікон). Кнопки — компонент Button розміру \`md\` з усіма його станами. Хрестик фокусується з клавіатури, коли є \`onClose\`.

**Токени.** Усі токени Window, плюс \`accent\` (рамка наведення й фокусу), \`rounded-card\`, \`ink\` (текст, рамка обкладинки й тегів), \`accent\` + \`on-accent\` (екран з іконкою, коли обкладинки немає), \`aspect-cover\` (обкладинка), \`font-sans\` + \`text-lead\` (назва), \`font-mono\` + \`text-caption\` (роль, рік, теги), \`font-sans\` + \`text-body\` (опис), відступи 2, 3, 4.

**Коли використовувати.** Короткий анонс кейса на першому екрані чи в списку робіт.

**Коли ні.** Повна сторінка кейса. Довгий текст: опис має вміщатися в 2–4 рядки.

**Як брати в код.**
\`\`\`tsx
import { ProjectWindow } from "@/components/ProjectWindow/ProjectWindow";

<ProjectWindow
  title="Folio.app"
  heading="A book club app that keeps up with every reader"
  meta="UI/UX Designer · 2026"
  tags={["Mobile", "UX Research"]}
  cover={{ src: "/images/work/folio/cover.jpg", alt: "Folio app on a phone" }}
  description="A shared reading app for book clubs."
  href="/work/folio"
  onClose={() => closeProject("folio")}
/>
\`\`\`
`;

const meta: Meta<StoryArgs> = {
  title: "Components/ProjectWindow",
  component: ProjectWindow,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    title: { control: "text" },
    heading: { control: "text" },
    meta: { control: "text" },
    tags: { control: "object" },
    cover: { control: "object" },
    description: { control: "text" },
    kind: { control: "select", options: ["web", "mobile"] },
    href: { control: "text" },
    onClose: { control: false },
    onMinimize: { control: false },
    width: {
      control: { type: "range", min: 300, max: 820, step: 10 },
      description: "Лише для історії: ширина вікна, px.",
    },
  },
  args: {
    title: "Folio.app",
    heading: "A book club app that keeps up with every reader",
    meta: "UI/UX Designer · 2026",
    tags: ["Mobile", "UX Research", "Design System"],
    cover: { src: folioCover.src, alt: "Folio app on a phone next to four book covers" },
    description: "A shared reading app for book clubs that don't fall apart when life gets busy.",
    kind: "mobile",
    href: "/work/folio",
    onClose: fn(),
    width: 540,
  },
  decorators: [
    (Story, { args }) => (
      <div className="bg-canvas p-8">
        {/* story frame only: 540 is the window width on the hero */}
        <div style={{ width: args.width, maxWidth: "100%" }}>
          <Story />
        </div>
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<StoryArgs>;

export const Playground: Story = {};
