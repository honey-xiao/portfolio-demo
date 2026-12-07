import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { MusicPlayer, type MusicPlayerProps } from "./MusicPlayer";

const description = `
**Що це.** Музичний плеєр у вікні ретро-ОС (\`music.mp3\`) за макетом Аліси: ліворуч обкладинка, праворуч виконавець і пісня, піксельна смуга прогресу з повзунком і п'ять кнопок — піксельні значки Аліси з макета без підкладки: назад, грати, пауза, стоп, вперед. Сам музику не вмикає: лише після натискання «грати».

**Параметри.**
- \`tracks\` — пісні: \`{ artist, title, src?, cover? }[]\` (обовʼязковий). \`src\` — адреса аудіофайлу; без неї кнопки й повзунок недоступні з поясненням «The song is coming soon.». \`cover\` — картинка; без неї — світла заглушка.
- \`title\` — назва в смузі заголовка, за замовчуванням \`music.mp3\`.
- \`onClose\`, \`onMinimize\` — хрестик і «_» стають кнопками (як у Window).
- \`closeOnly\` — лише хрестик (телефон і планшет).
- \`titleAs\` — рівень заголовка, за замовчуванням \`p\`.

**Варіанти і стани.** Без аудіо (як зараз на сайті) — усі кнопки недоступні (Button \`disabled\` з \`disabledReason\`, значки \`ink-muted\`). З аудіо: «грати» натиснута (\`pressed\`, значок \`accent\`), поки музика грає; «стоп» — пауза й на початок; «назад» — на початок пісні, а на самому початку — попередня; «вперед» — наступна. З однією піснею «назад» і «вперед» недоступні. Повзунок — звичайний \`<input type="range">\` (стрілки клавіатури, читач екрана чує «1:05 of 3:10»), намальований як у макеті Аліси: лінія \`ink\` і світлий квадрат у піксельній рамці зі зрізаними кутами; фокус — пунктир \`accent\` на квадраті. Стани вікна — з Window. В історії — перемикач \`withAudio\` (короткий тестовий звук).

**Токени.** Обкладинка — \`aspect-portrait\`, \`line\` з \`shadow-bevel-pressed\`; текст — \`font-mono\` + \`text-caption\`, \`ink\`; смуга — \`ink\`, повзунок — \`canvas\` у рамці \`ink\`; кнопки — Button \`icon\` (значок \`ink\`, наведення й «грати» під час гри — \`accent\`); відступи 2 і 4. Значки — з макета Аліси, сітка 2px; одразу під смугою прогресу, кольору тексту кнопки.

**Коли використовувати.** Плеєр на сторінці «Про мене».

**Коли ні.** Відео чи звук, що вмикається сам.

**Як брати в код.**
\`\`\`tsx
import { MusicPlayer } from "@/components/MusicPlayer/MusicPlayer";

<MusicPlayer tracks={[{ artist: "DPR IAN", title: "Nerves", src: "/music/nerves.mp3" }]} />
\`\`\`
`;

/** A short test tone (a WAV made on the fly), so the story can play without a real song. */
function testTone() {
  const rate = 8000;
  const seconds = 4;
  const n = rate * seconds;
  const buf = new ArrayBuffer(44 + n);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + n, true);
  str(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate, true);
  v.setUint16(32, 1, true);
  v.setUint16(34, 8, true);
  str(36, "data");
  v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128 + Math.round(20 * Math.sin((2 * Math.PI * 440 * i) / rate)));
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}

type StoryArgs = MusicPlayerProps & { withAudio: boolean; twoSongs: boolean };

const meta = {
  title: "Components/MusicPlayer",
  component: MusicPlayer,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    withAudio: { control: "boolean", description: "Дати пісні аудіо (тестовий звук; лише в історії)." },
    twoSongs: { control: "boolean", description: "Дві пісні: «назад» і «вперед» доступні (лише в історії)." },
    title: { control: "text" },
    closeOnly: { control: "boolean" },
    tracks: { control: false },
    onClose: { control: false },
    onMinimize: { control: false },
    titleAs: { control: false },
  },
  args: {
    withAudio: false,
    twoSongs: false,
    title: "music.mp3",
    closeOnly: false,
    tracks: [{ artist: "DPR IAN", title: "Nerves" }],
    onClose: fn(),
    onMinimize: fn(),
  },
  render: ({ withAudio, twoSongs, ...args }) => {
    const src = withAudio ? testTone() : undefined;
    const tracks = [
      { artist: "DPR IAN", title: "Nerves", src },
      ...(twoSongs ? [{ artist: "Artist", title: "Second song", src }] : []),
    ];
    return <MusicPlayer key={`${withAudio}-${twoSongs}`} {...args} tracks={tracks} />;
  },
  decorators: [
    (Story) => (
      <div className="bg-canvas p-8">
        {/* story frame only: the player's width on the About desktop */}
        <div style={{ width: 356 }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
