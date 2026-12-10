"use client";

import Image, { type StaticImageData } from "next/image";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import recycleBin from "@/assets/about/folders/recycle-bin.svg";
import cloud from "@/assets/about/cloud.svg";
import infoDecor from "@/assets/hero/info-bg-decor.svg";
import sparkleBig from "@/assets/hero/sparkle-big.svg";
import sparkleBottom from "@/assets/hero/sparkle-bottom.svg";
import sparkleTop from "@/assets/hero/sparkle-top.svg";
import folderCreepy from "@/assets/about/folders/folder-creepy.svg";
import folderPath from "@/assets/about/folders/folder-path.svg";
import folderProcess from "@/assets/about/folders/folder-process.svg";
import folderStory from "@/assets/about/folders/folder-story.svg";
import folderTools from "@/assets/about/folders/folder-tools.svg";
import { Button } from "@/components/Button/Button";
import type { ChatMascotMood } from "@/components/ChatMascot/ChatMascot";
import { DesktopIcon } from "@/components/DesktopIcon/DesktopIcon";
import { useDraggable } from "@/components/Hero/useDraggable";
import { ManagedWindow, useWindowManager } from "@/components/Hero/windowManager";
import { MochiWindow } from "@/components/MochiWindow/MochiWindow";
import { MusicPlayer, type Track } from "@/components/MusicPlayer/MusicPlayer";
import { SpeechBubble } from "@/components/SpeechBubble/SpeechBubble";
import { Terminal } from "@/components/Terminal/Terminal";
import { WatchingBunny } from "@/components/WatchingBunny/WatchingBunny";
import { Window } from "@/components/Window/Window";
import { siteQuickItems, usePageTaskbar } from "@/components/sections/SiteFooter";
import { OWNER } from "@/lib/site";

/*
 * Layout geometry (not design tokens): the desktop is Alisa's 1440×1024 Figma frame, scaled to the
 * browser width, like the home page. Positions and sizes below are where each piece sits on it.
 */
const STAGE_W = 1440;
const STAGE_H = 1024;
/** The desktop stage is shown from Tailwind's `xl`; below it, the stacked column. */
const DESKTOP_MEDIA = "(min-width: 1280px)";
const STACKED_MEDIA = "(max-width: 1279.98px)";

/** The main window: hello.exe with the folders, the bunny and the Recycle Bin. */
const INFO = { left: 180, top: 32, width: 1080, screenH: 540 };
/** Inside hello.exe's screen. */
const DECOR = { left: 230, top: 50, width: 760, height: 430 };
const BUBBLE = { left: 300, top: 28, width: 480 };
const BUNNY = { left: 440, top: 190, width: 230 };
/** Stacked layout: the bunny under the bubble. */
const BUNNY_STACKED_W = 180;
/** Folder icons: Alisa's topic folders (190×150 art), on the desktop and in the column. */
const ICON_W = 80;
const ICON_W_STACKED = 72;
/** Fun facts: dark notes over the bottom edge of hello.exe. */
const FACT_W = 267;
/** In one row, 32px apart, from hello.exe's left edge. */
const FACT_SPOTS = [0, 1, 2].map((i) => ({ left: INFO.left + i * (FACT_W + 32), top: 612 }));
const PLAYER = { left: 1056, top: 628, width: 356 };
/**
 * The call at the end: a smaller window under the fun facts, moved right — it starts under the
 * second note, clear of the player; 40px below the notes' usual bottom, so a longer note never runs
 * into it.
 */
const CTA = { left: INFO.left + FACT_W + 32, top: 790, width: 520 };
/** Opened windows: a cascade from the top left, 40px right and down each. */
const CASCADE = { left: 17, top: 27, step: 40 };
/** Dragging: a window's titlebar always stays this far above the stage's bottom edge. */
const TITLE_KEEP = 56;

/** Window ids are also their addresses: `/about#story` opens my_story.exe. */
type FileId = "story" | "path" | "process" | "tools" | "creepy" | "bin";
/** Everything that can be dragged on the desktop: the files, the notes and the player. */
type DragId = FileId | `fact-${number}` | "player";

type File = {
  id: FileId;
  /** Under the icon. */
  label: string;
  /** Icon art: Alisa's topic folders and her Recycle Bin. */
  icon: StaticImageData;
  /** Icon size against a folder's: the bin is taller than wide, so it's drawn narrower. @default 1 */
  iconScale?: number;
  /** Where the icon sits inside hello.exe's screen, on the desktop. */
  at: { left: number; top: number };
  /** In the window's titlebar and on its taskbar button. */
  title: string;
  /** Mochi's mood in this window. */
  mood: ChatMascotMood;
  /** What Mochi says about this file. */
  mochi: string;
  /** Desktop: window width and the tallest its sheet gets before it scrolls, px. */
  width: number;
  sheetH: number;
  /** The file itself. */
  body: ReactNode;
};

/*
 * Тексти сторінки — з відповідей Аліси (10.12.2026), факти в docs/about-facts.md: нічого,
 * чого там немає, сюди не пишемо. Аліса прочитала й прийняла всі тексти, разом з репліками Моті.
 */

/** Recycle Bin: what Alisa doesn't do, as deleted files. */
const BIN_FILES = [
  { name: "tech_meets_nature_2000s.jpg", why: "never liked that era." },
  { name: "euro_renovation_2010s.png", why: "it has its own vibe, just not mine. Stylish or cute — pick one." },
  { name: "too_ai_looking.png", why: "looks cheap." },
  { name: "grey.swatch", why: "the colour of dirt." },
];

/** A paragraph of a file. */
function P({ children }: { children: ReactNode }) {
  return <p className="font-sans text-body text-ink">{children}</p>;
}

const FILES: File[] = [
  {
    id: "story",
    label: "My story",
    icon: folderStory,
    at: { left: 40, top: 24 },
    title: "my_story.exe",
    mood: "listening",
    mochi: "This one’s the longest. Grab a tea!",
    width: 640,
    sheetH: 520,
    body: (
      <>
        <P>Hi again! I’m Alisa — friends call me Xiao.</P>
        <P>
          As a kid I loved drawing, but my hands had other plans. So I knitted, made beaded crafts, danced and wrote
          fanfiction — the stories I’d love to read myself. Anything where I could show who I am.
        </P>
        <P>
          Maths and physics came easy at school, so I chose rules and went to architecture school. The rules were
          there — too many of them. Every creative idea hit the statics of the building.
        </P>
        <P>I also tried game dev: 3D modelling, narrative design, lots of games for inspiration. Still not it.</P>
        <P>
          Then I joined a free GoIT marathon. The prize for finishing every task was the full course, and I told
          myself: “If this is mine, I’ll win it.” I won.
        </P>
        <P>
          In UI/UX I make things beautiful and easy to use, and the rules sit right next to the visuals. Exactly
          what I was looking for.
        </P>
      </>
    ),
  },
  {
    id: "path",
    label: "My path",
    icon: folderPath,
    at: { left: 40, top: 144 },
    title: "my_path.exe",
    mood: "listening",
    mochi: "Spoiler: there were detours.",
    width: 520,
    sheetH: 400,
    body: (
      <>
        <P>
          Architecture school in one example: my first project, a family house, I polished to perfection. The second
          one was exactly the same — same bathrooms, same bedrooms, just bigger. No room to create, so I left.
        </P>
        <P>
          Then came bars. I started at KFC with zero experience and quickly levelled up my Slovak. In my first hookah
          bar I was only a bartender — they didn’t let me near the hookahs, sadly. But I learned priorities: a full
          house at six and you’re alone. Need tea and lemonade? Kettle first, lemonade while it heats. I still work
          like this.
        </P>
        <P>
          The next hookah bar taught me to make hookahs, talk to people, solve problems and think fast. Now I work
          where I can do it all: I invent cocktails and flavours, and I love a full house. Eight hookahs on the
          tables in 15 minutes, ten cocktails in 20 — fast and right the first time, or the whole route falls apart.
        </P>
        <P>
          In design: Folio is my study project, VSL — a client project from GoIT’s partners, and LorryDesk — my own
          product with a developer. He does the tech, I do everything else, and the design is all mine.
        </P>
      </>
    ),
  },
  {
    id: "process",
    label: "How I work",
    icon: folderProcess,
    at: { left: 40, top: 264 },
    title: "how_i_work.exe",
    mood: "confused",
    mochi: "I peeked. It’s very organised. Suspiciously organised.",
    width: 520,
    sheetH: 400,
    body: (
      <>
        <P>
          I start with research: what is needed, who needs it — and is it needed at all. Reviews of competitors show
          what people really miss.
        </P>
        <P>If I find something that isn’t in the brief, I still bring it to the client, with arguments for why.</P>
        <P>
          Then a sketch, a wireframe, and I send it over: does the colour fit the style, the font, the shades? I also
          check if people notice the CTA and find what they need as they move around the site — a tiny QA test.
        </P>
        <P>
          LorryDesk is where I realised I love UX more than drawing. The brief just said “make the work easier”. I
          don’t even have a driving licence, so I talked a lot with short-haul truck drivers about how their trips
          go — and started thinking about flows, comfortable buttons and pauses.
        </P>
        <P>My favourite part is research. The part I do through gritted teeth: hunting typos — I like to move fast.</P>
      </>
    ),
  },
  {
    id: "tools",
    label: "Tools",
    icon: folderTools,
    at: { left: 156, top: 24 },
    title: "tools.exe",
    mood: "party",
    mochi: "Ooh, shiny tools!",
    width: 520,
    sheetH: 400,
    body: (
      <>
        <P>Figma — design.</P>
        <P>FigJam — user flows and matrices, so the transitions are easy to see.</P>
        <P>
          AI — advice and a faster routine: competitor research, reviews, analysis, references, and describing my
          decisions.
        </P>
        <P>Pixel art — I just love the style. I can’t really draw, so pixels are perfect.</P>
      </>
    ),
  },
  {
    id: "creepy",
    label: "Creepy cute",
    icon: folderCreepy,
    at: { left: 156, top: 144 },
    title: "creepy_cute.exe",
    mood: "party",
    mochi: "My favourite folder. Don’t tell the others.",
    width: 520,
    sheetH: 400,
    body: (
      <>
        <P>
          Creepy cute is basically me. I love cute things: Sanrio, pink plushies, frills — Lolita style is the gold
          standard.
        </P>
        <P>And I love horror. Poppy Playtime is the best example: Huggy Wuggy and Kissy Missy are exactly this style.</P>
        <P>When a product has room for a bit of me, I add cute pictures — they make people trust it.</P>
      </>
    ),
  },
  {
    id: "bin",
    label: "Recycle Bin",
    icon: recycleBin,
    iconScale: 0.75,
    at: { left: 924, top: 396 },
    title: "recycle_bin.exe",
    mood: "confused",
    mochi: "Why are these in the bin? …Oh. Good.",
    width: 480,
    sheetH: 400,
    body: (
      <>
        <p className="font-mono text-caption text-ink">C:\Alisa\Recycle Bin — deleted for good:</p>
        <ul className="flex flex-col gap-2">
          {BIN_FILES.map((f) => (
            <li key={f.name} className="font-sans text-body text-ink">
              <span className="font-mono text-caption">{f.name}</span> — {f.why}
            </li>
          ))}
        </ul>
      </>
    ),
  },
];
const FOLDERS = FILES.filter((f) => f.id !== "bin");
const BIN = FILES.find((f) => f.id === "bin")!;
const IDS = FILES.map((f) => f.id);
const fileOf = (id: FileId) => FILES.find((f) => f.id === id)!;
/** The path under a window's title, like an address in Windows Explorer. */
const pathOf = (f: File) => `hello > ${f.label.toLowerCase()}`;

/** Fun facts: dark cmd.exe notes. */
const FACTS = [
  "I’m a night owl — a very late one. Mornings are for errands, nights are for work, when nobody bothers me.",
  "I’m allergic to the sun. Probably a vampire.",
  "I love spices, and you can taste it in my hookahs. Sage with saffron? I’ll make you a mix like you’re at a Turkish bazaar.",
];

/** The bunny's bio: who Alisa is and what drives her, in her own voice. */
const GREETING =
  "Hi! Before I design anything, I dig into people’s problems — reviews, competitors, real talks — to find what they actually need. Open a folder to dig into me.";

/** The call at the end of the page, above the «Write me» button. */
const CTA_TEXT =
  "Looking for a designer for your product team? Tell me about the role — I reply within 1 working day.";

/** Under the heading: the full name, visible (the heading itself is a cmd prompt). */
const SUBTITLE = `${OWNER} · UI/UX designer from Bratislava`;

/** Scales the fixed 1440×1024 desktop to the page width. */
function useStageScale() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / STAGE_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, scale };
}

/**
 * The page heading: a cmd.exe prompt with a blinking caret, like on Contacts. Screen readers and
 * search get plain words; the prompt is the picture of them.
 */
function Prompt() {
  return (
    <h1 className="font-terminal text-title whitespace-nowrap text-ink">
      <span className="sr-only">About me — {OWNER}, UI/UX designer</span>
      <span aria-hidden="true">
        C:\Alisa&gt; about_me
        <span className="animate-caret motion-reduce:animate-none">_</span>
      </span>
    </h1>
  );
}

/*
 * The page background: pixel clouds (like in hello.exe's screen), sparkles (like by «Portfolio»
 * on the home page) and dots, scattered at random but the same on every visit (a fixed seed, so
 * the server and the browser draw the same). One colour — the surface token — as CSS masks.
 */
type Speck = { src: string; w: number; h: number; x: number; y: number };

/** A small seeded random (mulberry32): the same "chaos" every time. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Jittered grid: one piece per cell, at a random spot in it, so the page is covered evenly. */
function scatter(
  rand: () => number,
  cols: number,
  rows: number,
  art: { src: string; width: number; height: number }[],
  size: [number, number],
): Speck[] {
  const out: Speck[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = art[Math.floor(rand() * art.length)];
      const w = Math.round(size[0] + rand() * (size[1] - size[0]));
      out.push({
        src: a.src,
        w,
        h: Math.round((w * a.height) / a.width),
        x: ((c + 0.1 + rand() * 0.8) / cols) * 100,
        y: ((r + 0.1 + rand() * 0.8) / rows) * 100,
      });
    }
  }
  return out;
}

const DOT = { src: "", width: 1, height: 1 };
const SPECKS: Speck[] = (() => {
  const rand = seeded(7);
  return [
    ...scatter(rand, 3, 4, [cloud], [64, 112]),
    ...scatter(rand, 4, 4, [sparkleBig, sparkleTop, sparkleBottom], [20, 40]),
    ...scatter(rand, 7, 6, [DOT], [4, 8]),
  ];
})();

/** The background layer: behind everything, not clickable, hidden from screen readers. */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {SPECKS.map((p, i) => (
        <span
          key={i}
          className="absolute bg-surface"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.w,
            height: p.src ? p.h : p.w,
            ...(p.src && {
              maskImage: `url("${p.src}")`,
              maskSize: "contain",
              maskRepeat: "no-repeat",
            }),
          }}
        />
      ))}
    </div>
  );
}

/**
 * The call at the end of the page: a window of its own (on the window body, not the busy
 * background), with «Write me» to the Contacts page.
 */
function CallToAction() {
  return (
    <Window title="write_me.exe" titleAs="h2">
      <div className="flex flex-wrap items-center justify-between gap-4 px-3 pb-3">
        <div className="flex flex-col gap-2">
          <p className="font-pixel text-lead text-ink">Let’s work together</p>
          <p className="font-sans text-body text-ink">{CTA_TEXT}</p>
        </div>
        <Button href="/contact">Write me</Button>
      </div>
    </Window>
  );
}

/** A fun fact: a dark cmd.exe note. */
function Fact({ n, text }: { n: number; text: string }) {
  return (
    <Terminal title={`fun_fact_${n}`}>
      {/* Light text of the terminal (line on ink), not Todo's ink. */}
      <p>{text}</p>
    </Terminal>
  );
}

/**
 * The music player (music.mp3). No audio file yet: the buttons say the song is coming soon. Put
 * the file in `public/music/` and give the track `src` (and a `cover` from `src/assets/`).
 */
const PLAYLIST: Track[] = [{ artist: "DPR IAN", title: "Nerves" }];

function Player() {
  return <MusicPlayer tracks={PLAYLIST} />;
}

/**
 * Сторінка «Про мене» (`/about`) за каркасом Аліси: заголовок — рядок cmd «C:\Alisa> about_me_» угорі зліва, як на «Контактах», велике вікно hello.exe
 * з папками-темами, хмаринкою й живим зайцем і Корзиною в кутку; під ним три темні заметки fun
 * facts (cmd.exe) і плеер з музикою. Папка відкриває вікно-файл MochiWindow, де Моті коментує вміст.
 * Від `xl` — масштабований «стіл» 1440×1024, як на головній: вікна, заметки й плеер тягнуться,
 * вікна згортаються в панель задач. Нижче `xl` — колонка, вікна відкриваються модально.
 */
export function AboutPage() {
  const router = useRouter();
  const { ref, scale } = useStageScale();
  const wm = useWindowManager({ ids: IDS, scale, media: DESKTOP_MEDIA });
  const drag = useDraggable<DragId>({
    scale,
    stage: { width: STAGE_W, height: STAGE_H },
    keep: TITLE_KEEP,
    raise: wm.raise,
  });
  const icons = useRef<Partial<Record<FileId, HTMLImageElement | null>>>({});
  useLayoutEffect(() => wm.flushFocus());

  /** Where a window opens on the desktop: the cascade; the bin next to its icon. */
  const home = (id: FileId) => {
    if (id === "bin") return { left: 820, top: 200 };
    const i = FOLDERS.indexOf(fileOf(id));
    return { left: CASCADE.left + i * CASCADE.step, top: CASCADE.top + i * CASCADE.step };
  };

  const startItems = [
    { label: "Desktop", onSelect: () => router.push("/") },
    { label: "My projects", onSelect: () => router.push("/#projects") },
    { label: "Write me", onSelect: () => router.push("/contact") },
  ];
  /** Taskbar button: a minimized window comes back, the front one minimizes, others come up. */
  const onTaskbarWindow = (id: string) => {
    const win = id as FileId;
    if (wm.isMinimized(win)) wm.restore(win);
    else if (wm.top === win) wm.minimize(win);
    else wm.front(win);
  };
  // The footer lives in the layout: the page buttons next to Start, «About me» marked as here.
  usePageTaskbar({
    startItems,
    quickItems: siteQuickItems("about"),
    windows: wm.taskOrder.map((id) => ({
      id,
      title: fileOf(id).title,
      minimized: wm.isMinimized(id),
      active: wm.top === id,
    })),
    onWindowClick: onTaskbarWindow,
    windowRef: (id) => wm.dockRef(id as FileId),
  });

  const icon = (f: File) => (
    <DesktopIcon
      label={f.label}
      icon={f.icon}
      iconWidth={Math.round(ICON_W * (f.iconScale ?? 1))}
      onClick={() => wm.open(f.id, icons.current[f.id])}
      expanded={wm.isOpen(f.id)}
      iconRef={(el) => {
        icons.current[f.id] = el;
      }}
    />
  );

  return (
    <>
      <section aria-label={`About me — ${OWNER}, UI/UX designer`} className="relative w-full bg-canvas pb-section">
        <Backdrop />
        {/* Heading: top left over the content column, like on Contacts (both layouts). */}
        <header className="relative mx-auto flex w-full max-w-content flex-col gap-2 px-4 pt-4 md:px-8 md:pt-8">
          <Prompt />
          <p className="font-sans text-body text-ink">{SUBTITLE}</p>
        </header>

        {/* Below 1280px the desktop is too small to read: the same pieces stack in a column. */}
        <AboutStacked />

        {/* ---------- desktop (xl and up): the scaled 1440×1024 stage ---------- */}
        <div ref={ref} className="relative hidden w-full overflow-hidden xl:block" style={{ height: STAGE_H * scale }}>
          <div
            className="absolute top-0 left-0 origin-top-left"
            style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}
          >
            {/* ---------- hello.exe: the base of the desktop, doesn't drag ---------- */}
            <div className="absolute" style={{ left: INFO.left, top: INFO.top, width: INFO.width, zIndex: 1 }}>
              <Window title="hello.exe" size="lg">
                <div className="relative bg-linear-to-b from-line to-canvas" style={{ height: INFO.screenH }}>
                  <Image src={infoDecor} alt="" unoptimized className="absolute" style={DECOR} />
                  <div className="absolute" style={{ left: BUBBLE.left, top: BUBBLE.top, width: BUBBLE.width }}>
                    <SpeechBubble layout="chat" tailSide="bottom">
                      {GREETING}
                    </SpeechBubble>
                  </div>
                  <div className="absolute" style={{ left: BUNNY.left, top: BUNNY.top }}>
                    <WatchingBunny width={BUNNY.width} />
                  </div>
                  <nav aria-label="About me folders">
                    {FOLDERS.map((f) => (
                      <div key={f.id} className="absolute" style={f.at}>
                        {icon(f)}
                      </div>
                    ))}
                  </nav>
                  {/* Recycle Bin: on its own, bottom right, like on a PC */}
                  <div className="absolute" style={BIN.at}>
                    {icon(BIN)}
                  </div>
                </div>
              </Window>
            </div>

            {/* ---------- fun facts: drag, and come in front when clicked ---------- */}
            <section aria-label="Fun facts">
              {FACTS.map((fact, i) => {
                const id: DragId = `fact-${i}`;
                return (
                  <div
                    key={fact}
                    className="absolute"
                    style={{ ...drag.place(id, FACT_SPOTS[i]), width: FACT_W, zIndex: drag.layer(id) + 1 }}
                    onPointerDown={(e) => {
                      drag.bringForward(id);
                      drag.onPointerDown(id, FACT_SPOTS[i])(e);
                    }}
                  >
                    <Fact n={i + 1} text={fact} />
                  </div>
                );
              })}
            </section>

            {/* ---------- music player ---------- */}
            <div
              className="absolute"
              style={{ ...drag.place("player", PLAYER), width: PLAYER.width, zIndex: drag.layer("player") }}
              onPointerDown={(e) => {
                drag.bringForward("player");
                drag.onPointerDown("player", PLAYER)(e);
              }}
            >
              <Player />
            </div>

            {/* ---------- the call at the end: a window under the notes, on to Contacts ---------- */}
            <div className="absolute" style={{ ...CTA, zIndex: 1 }}>
              <CallToAction />
            </div>

            {/* ---------- the files (open from the folders) ---------- */}
            {FILES.map((f) => (
              <ManagedWindow
                key={f.id}
                wm={wm}
                id={f.id}
                label={f.title}
                className="absolute"
                style={{ ...drag.place(f.id, home(f.id)), width: f.width, zIndex: wm.zIndex(f.id) }}
                onPointerDown={(e) => {
                  wm.front(f.id);
                  drag.onPointerDown(f.id, home(f.id))(e);
                }}
                onFocus={() => wm.front(f.id)}
              >
                <MochiWindow
                  title={f.title}
                  path={pathOf(f)}
                  mood={f.mood}
                  mochi={f.mochi}
                  maxHeight={f.sheetH}
                  onClose={() => wm.close(f.id)}
                  onMinimize={() => wm.minimize(f.id)}
                >
                  {f.body}
                </MochiWindow>
              </ManagedWindow>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/** Stacked layout: widest the speech bubble gets, px (like the home page). */
const BUBBLE_MAX_W = 360;
/** Stacked layout: the notes and the player keep about their desktop width, never stretched. */
const NOTE_MAX_W = 356;

/**
 * Narrow screens (below 1280px): the same pieces in reading order — hello.exe (bubble,
 * bunny, folders, Recycle Bin), fun facts, player. Windows open over a dimmed screen (a modal
 * `<dialog>`); the Back button closes them.
 */
function AboutStacked() {
  const wm = useWindowManager({ ids: IDS, media: STACKED_MEDIA, backButton: true });
  const dialogRef = useRef<HTMLDialogElement>(null);
  const icons = useRef<Partial<Record<FileId, HTMLImageElement | null>>>({});

  // The dialog is open while any window is; the page under it doesn't scroll.
  const anyOpen = wm.openIds.length > 0;
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (anyOpen && !dialog.open) dialog.showModal();
    if (!anyOpen && dialog.open) dialog.close();
    document.documentElement.style.setProperty("overflow", anyOpen ? "hidden" : "");
    wm.flushFocus();
  });
  useEffect(() => () => document.documentElement.style.setProperty("overflow", ""), []);
  /** Esc: close the top window with its animation instead of the browser's instant close. */
  const onCancel = (e: SyntheticEvent) => {
    e.preventDefault();
    wm.closeTop();
  };
  /** A click on the dimmed screen (outside the window) closes the top one. */
  const onDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) wm.closeTop();
  };

  const icon = (f: File) => (
    <DesktopIcon
      label={f.label}
      icon={f.icon}
      iconWidth={Math.round(ICON_W_STACKED * (f.iconScale ?? 1))}
      onClick={() => wm.open(f.id, icons.current[f.id])}
      expanded={wm.isOpen(f.id)}
      iconRef={(el) => {
        icons.current[f.id] = el;
      }}
    />
  );

  return (
    <div className="relative mx-auto flex w-full max-w-content flex-col gap-8 px-4 pt-8 md:px-8 xl:hidden">
      {/* ---------- hello.exe ---------- */}
      <Window title="hello.exe" size="lg">
        <div className="relative flex flex-col gap-6 overflow-hidden bg-linear-to-b from-line to-canvas p-4">
          <Image
            src={infoDecor}
            alt=""
            unoptimized
            className="pointer-events-none absolute inset-0 size-full object-cover"
          />
          <div className="relative flex flex-col items-center gap-4">
            <div style={{ maxWidth: BUBBLE_MAX_W }}>
              <SpeechBubble layout="chat" tailSide="bottom">
                {GREETING}
              </SpeechBubble>
            </div>
            <WatchingBunny width={BUNNY_STACKED_W} />
          </div>
          <nav aria-label="About me folders" className="relative grid grid-cols-3 justify-items-center gap-4 sm:grid-cols-5">
            {FOLDERS.map((f) => (
              <div key={f.id}>{icon(f)}</div>
            ))}
          </nav>
          {/* Recycle Bin: on its own, bottom right, like on a PC */}
          <div className="relative self-end">{icon(BIN)}</div>
        </div>
      </Window>

      {/* ---------- fun facts and the player ---------- */}
      <section aria-label="Fun facts" className="flex flex-wrap gap-6">
        {FACTS.map((fact, i) => (
          <div key={fact} className="w-full" style={{ maxWidth: NOTE_MAX_W }}>
            <Fact n={i + 1} text={fact} />
          </div>
        ))}
      </section>
      <div className="w-full" style={{ maxWidth: NOTE_MAX_W }}>
        <Player />
      </div>
      <CallToAction />

      {/* ---------- windows: a modal over the dimmed screen ---------- */}
      <dialog
        ref={dialogRef}
        aria-label={wm.top ? fileOf(wm.top).title : undefined}
        onCancel={onCancel}
        onClick={onDialogClick}
        className="m-auto max-h-none overflow-visible border-0 bg-transparent p-0 backdrop:bg-ink/70"
        style={{ width: `min(${wm.top ? fileOf(wm.top).width : 520}px, 100vw - 32px)` }}
      >
        <div className="grid items-start">
          {wm.openIds.map((id, i) => {
            const f = fileOf(id);
            return (
              <ManagedWindow
                key={id}
                wm={wm}
                id={id}
                label={f.title}
                inert={id !== wm.top}
                className={`relative col-start-1 row-start-1 ${i > 0 ? "mt-8 ml-3 -mr-3" : ""}`}
              >
                {/* Taller than a phone screen: scrolls inside. -mx-2 + p-2: room for the hover/focus frame. */}
                <div className="-mx-2 max-h-svh overflow-y-auto p-2 py-4">
                  <MochiWindow
                    title={f.title}
                    path={pathOf(f)}
                    mood={f.mood}
                    mochi={f.mochi}
                    onClose={() => wm.close(id)}
                    closeOnly
                  >
                    {f.body}
                  </MochiWindow>
                </div>
              </ManagedWindow>
            );
          })}
        </div>
      </dialog>
    </div>
  );
}
