import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SiteFrame } from "@/components/sections/SiteFooter";
import { COMING_SOON } from "@/lib/caseCard";
// Imported, not by address: Storybook serves no public folder (see .storybook/main.ts).
import folioCover from "../../../public/images/work/folio/cover.jpg";
import { Hero } from "./Hero";

const description = `
**Що це.** Перший екран сайту: «робочий стіл» ретро-ОС. Вікно info.exe з позиціонуванням у хмаринці, зайцем і папками трьох проєктів; термінал cmd.exe з контактом; стос вікон Error; велике «Portfolio» з підписом.

**Параметри.** \`cards\` — картки кейсів (\`CaseCard[]\`, на сайті — \`getCards()\` з адмінки Keystatic); показуються перші три. Решта текстів і посилань задані всередині компонента.

**Як влаштований.** Дві розкладки з тих самих компонентів.
- Широкий екран (від брейкпоінта \`xl\`): фіксований «стіл» розміром як старий макет Figma, який масштабується під ширину вікна браузера. Розташування вікон на столі — геометрія макета (числа в \`Hero.tsx\`).
- Телефон і планшет (до \`xl\`): ті самі елементи стоять колонкою в порядку читання — «Portfolio» з підписом, info.exe (хмаринка, заєць, папки, кнопки), cmd.exe, стос із шести вікон Error (як на «столі»). Вікон проєктів на сторінці немає: папка відкриває одне вікно проєкту поверх затемненого екрана (модальний \`<dialog>\`, затемнення — \`ink\` з прозорістю). «My projects» відкриває там само вікно-провідник «My projects» (Window): рядок шляху \`C:\\Alisa\\projects\` і три папки проєктів; папка відкриває вікно проєкту поверх провідника, каскадом униз-праворуч. Закривається верхнє вікно — хрестиком, клавішею Esc або дотиком до затемнення; фокус повертається туди, звідки вікно відкрили (папка, файл у провіднику, кнопка «My projects»).

Кольори, шрифти, розміри тексту, відступи й тіні в обох розкладках — токени. «Portfolio» на вузьких екранах зменшується сам: токен \`text-display\` гнучкий.

**Стани й взаємодії.**
- Папка в info.exe або кнопка «My projects» — відкриває вікна проєктів з анімацією Windows 98 (\`animate-window-open\`); хрестик закриває (\`animate-window-close\`). Клік по вікну піднімає його нагору.
- Кнопка «About me» відкриває вікно «Про мене» (AboutWindow, адреса \`/#about\`): на «столі» — над info.exe, на телефоні й планшеті — поверх затемнення; на телефоні вікно прокручується всередині.
- Вікна Error закриваються по одному; останнє не закривається — заєць виглядає з-за нього й сміється (\`animate-laugh-peek\`, \`animate-laugh-bounce\`).
- Заєць стежить за курсором, кліпає, засинає й лякається (див. WatchingBunny).
- При «зменшеному русі» вікна відкриваються без анімації.
- У кожного вікна своя адреса: \`/#project-<адреса кейса>\` (\`/#project-folio\`), на телефоні ще \`/#projects\` (провідник). За таким посиланням сайт відкривається одразу з потрібним вікном; відкрите вікно записує свою адресу, закрите — прибирає.

**Менеджер вікон.** Усі вікна живуть за одними правилами з \`src/components/Hero/windowManager.tsx\`: відкрити (рамка вилітає з того, на що натиснули), закрити, підняти нагору, повернути фокус, адреса. Кожна розкладка лише вирішує, де вікно стоїть. Нове вікно (About me, чат) — це новий id у списку вікон розкладки і його вміст у \`ManagedWindow\`.

**Токени.** \`canvas\`, \`ink\`, \`font-pixel\` + \`text-display\` («Portfolio»), \`font-mono\` + \`text-lead\` (підписи), \`accent\` (рамка анімації вікна), а також усі токени вкладених компонентів: Window, Button, DesktopIcon, SpeechBubble, WatchingBunny, Terminal, ProjectWindow, ErrorWindow.

**Коли використовувати.** Один раз — перший екран головної сторінки.

**Коли ні.** Поза першим екраном головної сторінки. Обидві розкладки зручно перевіряти кнопкою Viewport у тулбарі Storybook (Small mobile, Tablet, Desktop).

**Футер.** Панель задач під Hero стоїть не в самій секції, а в \`src/app/(site)/layout.tsx\` (спільна для всіх сторінок); Hero передає їй свої пункти «Start», міні-панель і кнопки вікон хуком \`usePageTaskbar\`. В історії її показує обгортка \`SiteFrame\`, як на сайті.

**Як брати в код.**
\`\`\`tsx
import { Hero } from "@/components/Hero/Hero";
import { getCards } from "@/lib/cases";

// src/app/(site)/page.tsx — футер додає layout
<main>
  <Hero cards={await getCards()} />
</main>
\`\`\`
`;

const meta = {
  title: "Sections/Hero",
  component: Hero,
  tags: ["autodocs"],
  // The footer lives in the site layout: SiteFrame adds it here the same way.
  decorators: [
    (Story) => (
      <SiteFrame>
        <main>
          <Story />
        </main>
      </SiteFrame>
    ),
  ],
  parameters: {
    // Hero and the footer use the App Router (next/navigation): Storybook mocks it.
    nextjs: { appDirectory: true },
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  args: {
    cards: [
      {
        slug: "folio",
        windowName: "Folio.app",
        heading: "A book club app that keeps up with every reader",
        meta: "UI/UX Designer · 2026",
        tags: ["Mobile", "UX Research", "Design System"],
        description: "A shared reading app for book clubs that don't fall apart when life gets busy.",
        cover: { src: folioCover.src, alt: "Folio app on a phone next to four book covers" },
        kind: "mobile",
        href: "/work/folio",
      },
      ...COMING_SOON,
    ],
  },
} satisfies Meta<typeof Hero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
