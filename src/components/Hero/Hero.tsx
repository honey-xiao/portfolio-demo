"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type SyntheticEvent,
} from "react";
import avatar from "@/assets/about/avatar.svg";
import avatarBlink from "@/assets/about/avatar-blink.svg";
import toolAi from "@/assets/about/tool-ai.svg";
import toolAiEyes from "@/assets/about/tool-ai-eyes.svg";
import toolFigjam from "@/assets/about/tool-figjam.svg";
import figmaBottomLeft from "@/assets/about/tool-figma-bottom-left.svg";
import figmaCircle from "@/assets/about/tool-figma-circle.svg";
import figmaMiddleLeft from "@/assets/about/tool-figma-middle-left.svg";
import figmaTopLeft from "@/assets/about/tool-figma-top-left.svg";
import figmaTopRight from "@/assets/about/tool-figma-top-right.svg";
import toolPixel from "@/assets/about/tool-pixel.svg";
import bunnyLaugh from "@/assets/hero/bunny-laugh.svg";
import folderAbout from "@/assets/hero/folder-about.svg";
import folderContacts from "@/assets/hero/folder-contacts.svg";
import folderProjects from "@/assets/hero/folder-projects.svg";
import infoDecor from "@/assets/hero/info-bg-decor.svg";
import sparkleBig from "@/assets/hero/sparkle-big.svg";
import sparkleBottom from "@/assets/hero/sparkle-bottom.svg";
import sparkleTop from "@/assets/hero/sparkle-top.svg";
import { Button } from "@/components/Button/Button";
import {
  AboutWindow,
  type AboutTool,
} from "@/components/AboutWindow/AboutWindow";
import { ChatWindow } from "@/components/ChatWindow/ChatWindow";
import { DesktopIcon } from "@/components/DesktopIcon/DesktopIcon";
import { ErrorWindow } from "@/components/ErrorWindow/ErrorWindow";
import { TypedText } from "@/components/motion/TypedText";
import { SpeechBubble } from "@/components/SpeechBubble/SpeechBubble";
import { CaseWindow } from "@/components/sections/CaseWindow";
import { siteQuickItems, usePageTaskbar } from "@/components/sections/SiteFooter";
import { Terminal } from "@/components/Terminal/Terminal";
import type { CaseCard } from "@/lib/caseCard";
import { CONTACT_EMAIL } from "@/lib/contact";
import { FAILED_TEXT, sendRequest } from "@/lib/site";
import { WatchingBunny } from "@/components/WatchingBunny/WatchingBunny";
import { Window } from "@/components/Window/Window";
import { useDraggable } from "./useDraggable";
import { ManagedWindow, useWindowManager } from "./windowManager";

/*
 * Layout geometry (not design tokens): the hero is a fixed 1440×1024 "desktop" from the
 * old Figma frame, scaled to the browser width. Positions and sizes below are where each
 * piece sits on that desktop. Colors, fonts, text sizes, spacing and shadows come from tokens.
 */
const STAGE_W = 1440;
const STAGE_H = 1024;
/** The desktop stage is shown from Tailwind's `xl` breakpoint; below it, the stacked layout. */
const DESKTOP_MEDIA = "(min-width: 1280px)";
const STACKED_MEDIA = "(max-width: 1279.98px)";

const EMAIL = CONTACT_EMAIL;

const INFO = { left: 28, top: 28, width: 878, screenH: 392 };
const TERMINAL = { left: 1062, top: 28, width: 350 };
/** Case windows: the cover on the left, the text on the right. */
const PROJECT_W = 540;
const ERROR_W = 208;
/**
 * «Portfolio» on the desktop: under info.exe, right of the Error stack, so it is on the first
 * screen. The sparkles sit left of it (natural sizes × 0.8), the two captions under it.
 */
const TITLE = { left: 600, top: 596 };
const STARS = {
  top: { left: 430, top: 596, width: 64 },
  big: { left: 504, top: 616, width: 112 },
  bottom: { left: 442, top: 722, width: 96 },
};
const CAPTIONS = { by: { left: 609, top: 766 }, role: { left: 1173, top: 761 } };
/** The sparkles twinkle one after another, not all at once. */
const TWINKLE_DELAY = ["0s", "0.5s", "1s"];
/** About me window on the desktop: over info.exe, left of the project cascade. */
const ABOUT = { left: 380, top: 96, width: 676 };
/** Stacked layout: widest the bunny’s speech bubble gets, px. */
const BUBBLE_MAX_W = 360;
/** chat.exe (contact form) on the desktop: on the right, over cmd.exe. */
/* screenH: the chat screen scrolls inside the window past this height, so the window
   never runs off the bottom of the stage (which clips everything below it). */
const CHAT = { left: 960, top: 60, width: 440, screenH: 860 };
/** Error windows, back to front: each one 15px right and 27px lower. The first can't be closed. */
const ERROR_STACK = Array.from({ length: 6 }, (_, i) => ({
  left: 28 + i * 15,
  top: 650 + i * 27,
}));
/**
 * Sparkles left of "Portfolio" on phones and tablets: the desktop's cluster, in em of the title
 * size, so the same picture shrinks with the title (the desktop stage has its own numbers: STARS).
 * box — the cluster's size; overlap — how far the title starts inside it; drop — the title's top
 * below the cluster's top.
 * scale: the cluster is 0.6 of its desktop size next to the title — at full size the cluster and
 * "Portfolio" (≈4.5em wide) don't fit a phone or tablet width together.
 */
const SPARKLES = {
  scale: 0.6,
  box: { w: 1.165, h: 1.39 },
  overlap: 0.145,
  drop: 0.61,
  top: { left: 0, top: 0, w: 0.4 },
  big: { left: 0.465, top: 0.125, w: 0.7 },
  bottom: { left: 0.075, top: 0.79, w: 0.6 },
};
/** A sparkle measure in em of the title, at the cluster's scale. */
const em = (n: number) => `${n * SPARKLES.scale}em`;

/** How long the laughing bunny stays (matches animate-laugh-peek). */
const LAUGH_MS = 2200;
/**
 * Laughing bunny: art size, how far it rises above the last Error window's top edge,
 * room above for the bounce, and how much of it may stay hidden under the titlebar.
 */
const LAUGH = { w: 186, h: 182, peek: 106, headroom: 8, belowEdge: 12 };
const CASCADE_DELAY = 140;
/** Dragging: a window's titlebar always stays this far above the stage's bottom edge. */
const TITLE_KEEP = 56;

/** Window ids are also their addresses: `/#project-folio` opens Folio. */
type WinId = `project-${string}` | "projects" | "about" | "contact";
/** Everything that can be dragged on the desktop: the managed windows and the desktop's own. */
type DragId = WinId | "info" | "terminal" | `error-${number}`;
const projectWin = (slug: string): WinId => `project-${slug}`;

/** How many cases the home page shows: three folders fit info.exe; /work has them all. */
const HOME_CASES = 3;
/** Folder pictures in info.exe, one per case. */
const FOLDER_ICONS = [folderAbout, folderProjects, folderContacts];
/**
 * Where the case windows land on the desktop: a cascade under cmd.exe. The first case comes last,
 * so it's at the bottom of the cascade, in front of the others.
 */
const casePlace = (i: number, count: number) => {
  const step = count - 1 - i;
  return { left: 760 + step * 60, top: 290 + step * 70 };
};

const titleOf = (id: WinId, cases: CaseCard[]) =>
  id === "projects"
    ? "My projects"
    : id === "about"
      ? "Alisa.exe — Properties"
      : id === "contact"
        ? "chat.exe"
        : (cases.find((c) => projectWin(c.slug) === id)?.windowName ?? "");

/** Taskbar button text: the window title, About me shortened to fit. */
const taskbarTitleOf = (id: WinId, cases: CaseCard[]) =>
  id === "about" ? "Alisa.exe" : titleOf(id, cases);

/* ---------- About me: tools (Alisa’s pixel icons), short facts and the text (the avatar blinks and breathes) ---------- */
const ABOUT_FACTS = [
  { label: "Type", value: "UI/UX designer" },
  { label: "Makes", value: "Websites, mobile apps" },
  { label: "Lives in", value: "Bratislava" },
  { label: "Speaks", value: "Ukrainian, English, Slovak" },
  { label: "Status", value: "Open to full-time" },
];
const ABOUT_TOOLS: AboutTool[] = [
  {
    // the five shapes in different pinks, like the colours of the original logo; neighbours always differ
    label: "Figma",
    layers: [
      { src: figmaTopLeft, tone: "ink" },
      { src: figmaTopRight, tone: "accent" },
      { src: figmaMiddleLeft, tone: "accent" },
      { src: figmaCircle, tone: "ink" },
      { src: figmaBottomLeft, tone: "ink-muted" },
    ],
  },
  { label: "FigJam", icon: toolFigjam },
  {
    label: "AI-assisted design",
    icon: toolAi,
    layers: [{ src: toolAiEyes, tone: "ink" }],
  },
  { label: "Pixel illustration", icon: toolPixel },
];
const ABOUT_TEXT = (
  <p>
    I’m Alisa, or Xiao. I came to design from food service, with a detour
    through architecture school: I love mixing creativity with rules — there
    were just a few too many rules. Five years of writing novels taught me to
    dig into a problem until I understand the person inside it. So I make things
    pretty and easy, and send people little pieces of the design to see if they
    match their vibe. Creepy cute is just one piece of mine — I’m a lot of
    things at once.
  </p>
);

/**
 * Is the desktop layout on screen? null on the server and during hydration. Both layouts are in
 * the page (one hidden by CSS), so ids that must be unique (#nav) go only on the visible one.
 */
function useIsDesktop() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(DESKTOP_MEDIA);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(DESKTOP_MEDIA).matches,
    () => null,
  );
}

/** Scales the fixed 1440×1024 desktop to the section width. */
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
 * Перший екран: «робочий стіл» ретро-ОС з вікном info.exe (позиціонування, маскот, папки
 * проєктів), терміналом cmd.exe з контактом, стосом вікон Error і великим «Portfolio».
 * Кейси (`cards`) приходять з адмінки: `getCards()` на сторінці.
 */
export function Hero({ cards }: { cards: CaseCard[] }) {
  const router = useRouter();
  const { ref, scale } = useStageScale();
  const onDesktop = useIsDesktop();
  const cases = useMemo(() => cards.slice(0, HOME_CASES), [cards]);
  const ids = useMemo<WinId[]>(() => [...cases.map((c) => projectWin(c.slug)), "about", "contact"], [cases]);
  const wm = useWindowManager({
    ids,
    scale,
    media: DESKTOP_MEDIA,
  });
  const folderIcons = useRef<
    Partial<Record<string, HTMLImageElement | null>>
  >({});
  const aboutRef = useRef<HTMLSpanElement>(null);
  const contactRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => wm.flushFocus());
  const drag = useDraggable<DragId>({
    scale,
    stage: { width: STAGE_W, height: STAGE_H },
    keep: TITLE_KEEP,
    raise: wm.raise,
  });

  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  /** "My projects" on the desktop: all the windows fly out one after another, the first case in front. */
  const openAllProjects = () => {
    timers.current.forEach(clearTimeout);
    cases.toReversed().forEach(({ slug }, i) => {
      timers.current.push(
        window.setTimeout(
          () => wm.open(projectWin(slug), folderIcons.current[slug]),
          i * CASCADE_DELAY,
        ),
      );
    });
  };

  // The address "/#projects" (an old link): on the desktop that's "My projects".
  useEffect(() => {
    if (window.location.hash !== "#projects" || !window.matchMedia(DESKTOP_MEDIA).matches) return;
    // Clear the address in the same step that opens the windows: a cancelled run leaves it alone.
    const frame = requestAnimationFrame(() => {
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, "", pathname + search);
      openAllProjects();
    });
    return () => cancelAnimationFrame(frame);
    // once, on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /*
   * Error windows: the ones still open (indexes into ERROR_STACK). On the desktop each one can be
   * dragged and closed by its own ×; in the stacked layout the front one closes. The last one
   * can't be closed — the bunny laughs instead.
   */
  const [errors, setErrors] = useState(() => ERROR_STACK.map((_, i) => i));
  const errorsLeft = errors.length;
  const [laughing, setLaughing] = useState(false);
  const laughTimer = useRef(0);
  useEffect(() => () => clearTimeout(laughTimer.current), []);
  /** Closes Error window `i` (the front one by default). */
  const closeError = (i?: number) => {
    if (errorsLeft > 1) {
      setErrors((list) => list.filter((e) => e !== (i ?? list.at(-1))));
      return;
    }
    if (laughing) return;
    setLaughing(true);
    laughTimer.current = window.setTimeout(() => setLaughing(false), LAUGH_MS);
  };

  /** Start menu: every item leads to its page; the cases' windows open from info.exe. */
  const startItems = [
    { label: "About me", onSelect: () => router.push("/about") },
    { label: "My projects", onSelect: () => router.push("/work") },
    { label: "Write me", onSelect: () => router.push("/contact") },
  ];
  /** Taskbar button: a minimized window comes back, the front one minimizes, others come up. */
  const onTaskbarWindow = (id: string) => {
    const win = id as WinId;
    if (wm.isMinimized(win)) wm.restore(win);
    else if (wm.top === win) wm.minimize(win);
    else wm.front(win);
  };
  // The footer (taskbar) lives in the layout; the home page gives it its menu and windows.
  usePageTaskbar({
    startItems,
    quickItems: siteQuickItems("home"),
    windows: wm.taskOrder.map((id) => ({
      id,
      title: taskbarTitleOf(id, cases),
      minimized: wm.isMinimized(id),
      active: wm.top === id,
    })),
    onWindowClick: onTaskbarWindow,
    windowRef: (id) => wm.dockRef(id as WinId),
  });

  return (
    <section
      id="hero"
      className="w-full bg-canvas pb-section"
      aria-label="Alisa Hordon (Xiao) — UI/UX designer portfolio"
    >
      {/* Below 1280px the desktop is too small to read: windows stack in a column instead. */}
      <HeroStacked
        cases={cases}
        errorsLeft={errorsLeft}
        laughing={laughing}
        onCloseError={() => closeError()}
      />

      {/* ---------- desktop (xl and up): the scaled 1440×1024 stage ---------- */}
      <div
        ref={ref}
        className="relative hidden w-full overflow-hidden xl:block"
        style={{ height: STAGE_H * scale }}
      >
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: STAGE_W,
            height: STAGE_H,
            transform: `scale(${scale})`,
          }}
        >
          {/* ---------- info.exe ---------- */}
          {/* The desktop's windows stay above its sparkles and title when dragged over them; every
              window (these and the managed ones) shares one stacking counter, so the one clicked
              last comes in front of all the others. */}
          <div
            className="absolute"
            data-motion="window"
            data-order="0"
            style={{ left: INFO.left, top: INFO.top, width: INFO.width, zIndex: drag.layer("info") }}
          >
            <Window title="info.exe" size="lg">
              <div
                className="relative bg-linear-to-b from-line to-canvas"
                style={{ height: INFO.screenH }}
              >
                <Image
                  src={infoDecor}
                  alt=""
                  unoptimized
                  className="absolute"
                  style={{ left: 179, top: 16, width: 663, height: 375 }}
                />
                <nav
                  className="absolute flex flex-col gap-3"
                  style={{ left: 44, top: 34 }}
                  aria-label="Projects"
                >
                  {cases.map((c, i) => (
                    <DesktopIcon
                      key={c.slug}
                      label={c.windowName}
                      icon={FOLDER_ICONS[i]}
                      iconWidth={96}
                      onClick={() =>
                        wm.open(projectWin(c.slug), folderIcons.current[c.slug])
                      }
                      expanded={wm.isOpen(projectWin(c.slug))}
                      iconRef={(el) => {
                        folderIcons.current[c.slug] = el;
                      }}
                    />
                  ))}
                </nav>
                {/* The bunny introduces Alisa: this is also the positioning statement. */}
                <div className="absolute" style={{ left: 188, top: 50, width: 400 }}>
                  <SpeechBubble layout="chat" tailSide="right">
                    Hi! I’m Alisa, or Xiao — a UI/UX designer. I make websites
                    and mobile apps that are pretty, easy to use and just a
                    little bit spooky. Don’t worry, I only bite bad UX.
                  </SpeechBubble>
                </div>
                <div className="absolute" style={{ left: 588, top: 110 }}>
                  <WatchingBunny width={251} />
                </div>
              </div>
              {/* One width for all three: equal grid columns, as wide as the widest button. */}
              <div
                id={onDesktop === true ? "nav" : undefined}
                role="navigation"
                aria-label="Main"
                className="grid grid-flow-col auto-cols-fr gap-6 self-center"
              >
                {/* Wrapper: the About me window flies out of this button. */}
                <span ref={aboutRef} className="flex">
                  <Button
                    size="lg"
                    fullWidth
                    onClick={() => wm.open("about", aboutRef.current)}
                  >
                    About me
                  </Button>
                </span>
                <Button size="lg" fullWidth onClick={openAllProjects}>
                  My projects
                </Button>
                {/* Wrapper: chat.exe flies out of this button. */}
                <span ref={contactRef} className="flex">
                  <Button
                    size="lg"
                    fullWidth
                    onClick={() => wm.open("contact", contactRef.current)}
                  >
                    Write me
                  </Button>
                </span>
              </div>
            </Window>
          </div>

          {/* ---------- cmd.exe ---------- */}
          <div
            className="absolute"
            data-motion="window"
            data-order="0.15"
            style={{
              ...drag.place("terminal", TERMINAL),
              width: TERMINAL.width,
              zIndex: drag.layer("terminal"),
            }}
            onPointerDown={(e) => {
              drag.bringForward("terminal");
              drag.onPointerDown("terminal", TERMINAL)(e);
            }}
          >
            <Terminal email={EMAIL} messageHref="#contact" />
          </div>

          {/* ---------- big title + sparkles ---------- */}
          <Image
            src={sparkleBig}
            alt=""
            unoptimized
            className="absolute h-auto animate-twinkle motion-reduce:animate-none"
            style={{ ...STARS.big, animationDelay: TWINKLE_DELAY[0] }}
          />
          <Image
            src={sparkleTop}
            alt=""
            unoptimized
            className="absolute h-auto animate-twinkle motion-reduce:animate-none"
            style={{ ...STARS.top, animationDelay: TWINKLE_DELAY[1] }}
          />
          <Image
            src={sparkleBottom}
            alt=""
            unoptimized
            className="absolute h-auto animate-twinkle motion-reduce:animate-none"
            style={{ ...STARS.bottom, animationDelay: TWINKLE_DELAY[2] }}
          />
          <h1
            className="absolute font-pixel text-display whitespace-nowrap text-ink"
            data-motion="type"
            data-order="0"
            style={TITLE}
          >
            <TypedText text="Portfolio" caret="temporary" />
          </h1>
          <p
            className="absolute font-mono text-lead whitespace-nowrap text-ink"
            style={CAPTIONS.by}
          >
            by Alisa Hordon (Xiao)
          </p>
          <p
            className="absolute font-mono text-lead whitespace-nowrap text-ink"
            style={CAPTIONS.role}
          >
            UI/UX Designer
          </p>

          {/* ---------- laughing bunny: peeks out from behind the last Error window, wherever it is ---------- */}
          {laughing && (
            /* Clip box: the bunny is only ever visible above the window's top edge
               (it ends 1 art row below it, under the titlebar), never below the window. */
            <div
              aria-hidden="true"
              className="absolute overflow-hidden"
              style={{
                left: drag.place(`error-${errors[0]}`, ERROR_STACK[errors[0]]).left + 20,
                top:
                  drag.place(`error-${errors[0]}`, ERROR_STACK[errors[0]]).top -
                  LAUGH.peek -
                  LAUGH.headroom,
                width: LAUGH.w,
                height: LAUGH.headroom + LAUGH.peek + LAUGH.belowEdge,
                // Same layer as the last Error window (it comes first in the code, so the window stays in
                // front of it): above the other desktop windows, even ones dragged over this spot.
                zIndex: drag.layer(`error-${errors[0]}`),
              }}
            >
              <div
                className="absolute left-0 animate-laugh-peek motion-reduce:animate-none"
                style={{ top: LAUGH.headroom }}
              >
                <Image
                  src={bunnyLaugh}
                  alt=""
                  unoptimized
                  width={LAUGH.w}
                  height={LAUGH.h}
                  className="animate-laugh-bounce motion-reduce:animate-none"
                />
              </div>
            </div>
          )}

          {/* ---------- stacked Error windows: each one drags and closes on its own, except the last ---------- */}
          {errors.map((i) => (
            <div
              key={i}
              className="absolute"
              data-motion="window"
              // the stack pops up one window after another
              data-order={0.3 + i * 0.06}
              style={{
                ...drag.place(`error-${i}`, ERROR_STACK[i]),
                width: ERROR_W,
                zIndex: drag.layer(`error-${i}`),
              }}
              onPointerDown={(e) => {
                drag.bringForward(`error-${i}`);
                drag.onPointerDown(`error-${i}`, ERROR_STACK[i])(e);
              }}
            >
              <ErrorWindow href="#contact" onClose={() => closeError(i)} />
            </div>
          ))}

          {/* ---------- About me ---------- */}
          <ManagedWindow
            wm={wm}
            id="about"
            label={titleOf("about", cases)}
            className="absolute"
            style={{
              ...drag.place("about", ABOUT),
              width: ABOUT.width,
              zIndex: wm.zIndex("about"),
            }}
            onPointerDown={(e) => {
              wm.front("about");
              drag.onPointerDown("about", ABOUT)(e);
            }}
            onFocus={() => wm.front("about")}
          >
            <AboutWindow
              avatar={avatar}
              avatarBlink={avatarBlink}
              facts={ABOUT_FACTS}
              tools={ABOUT_TOOLS}
              onClose={() => wm.close("about")}
              onMinimize={() => wm.minimize("about")}
              maximizeHref="/about"
            >
              {ABOUT_TEXT}
            </AboutWindow>
          </ManagedWindow>

          {/* ---------- chat.exe: the contact form ---------- */}
          <ManagedWindow
            wm={wm}
            id="contact"
            label={titleOf("contact", cases)}
            className="absolute"
            style={{
              ...drag.place("contact", CHAT),
              width: CHAT.width,
              zIndex: wm.zIndex("contact"),
            }}
            onPointerDown={(e) => {
              wm.front("contact");
              drag.onPointerDown("contact", CHAT)(e);
            }}
            onFocus={() => wm.front("contact")}
          >
            <ChatWindow
              onSend={sendRequest}
              failedText={FAILED_TEXT}
              onClose={() => wm.close("contact")}
              onMinimize={() => wm.minimize("contact")}
              maximizeHref="/contact"
              maxHeight={CHAT.screenH}
            />
          </ManagedWindow>

          {/* ---------- project windows (open from the folders or "My projects") ---------- */}
          {cases.map((c, i) => {
            const id = projectWin(c.slug);
            const at = casePlace(i, cases.length);
            return (
              <ManagedWindow
                key={id}
                wm={wm}
                id={id}
                label={c.windowName}
                className="absolute"
                style={{
                  ...drag.place(id, at),
                  width: PROJECT_W,
                  zIndex: wm.zIndex(id),
                }}
                onPointerDown={(e) => {
                  wm.front(id);
                  drag.onPointerDown(id, at)(e);
                }}
                onFocus={() => wm.front(id)}
              >
                <CaseWindow
                  card={c}
                  onClose={() => wm.close(id)}
                  onMinimize={() => wm.minimize(id)}
                />
              </ManagedWindow>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Mobile/tablet error stack: the same six windows, each one step further right and down. */
const STACK_STEP = 12;

/**
 * Narrow screens (below 1280px): the same pieces as the desktop, stacked in reading order —
 * title, info.exe (positioning, bunny, folders, buttons), contact, Error windows.
 * Windows aren't on the page: they open over a dimmed screen (a modal `<dialog>`), the newest
 * one cascading over the previous one.
 */
function HeroStacked({
  cases,
  errorsLeft,
  laughing,
  onCloseError,
}: {
  cases: CaseCard[];
  errorsLeft: number;
  laughing: boolean;
  onCloseError: () => void;
}) {
  const ids = useMemo<WinId[]>(
    () => [...cases.map((c) => projectWin(c.slug)), "about", "contact", "projects"],
    [cases],
  );
  const wm = useWindowManager({
    ids,
    media: STACKED_MEDIA,
    backButton: true,
  });
  const onDesktop = useIsDesktop();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const myProjectsRef = useRef<HTMLSpanElement>(null);
  const aboutRef = useRef<HTMLSpanElement>(null);
  const contactRef = useRef<HTMLSpanElement>(null);
  const icons = useRef<Partial<Record<string, HTMLImageElement | null>>>({});
  const fileIcons = useRef<Partial<Record<string, HTMLImageElement | null>>>(
    {},
  );

  // The dialog is open while any window is; the page under it doesn't scroll.
  const anyOpen = wm.openIds.length > 0;
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (anyOpen && !dialog.open) dialog.showModal();
    if (!anyOpen && dialog.open) dialog.close();
    document.documentElement.style.setProperty(
      "overflow",
      anyOpen ? "hidden" : "",
    );
    wm.flushFocus();
  });
  useEffect(
    () => () => document.documentElement.style.setProperty("overflow", ""),
    [],
  );

  /** Esc: close the top window with the same animation instead of the browser's instant close. */
  const onCancel = (e: SyntheticEvent) => {
    e.preventDefault();
    wm.closeTop();
  };
  /** A click on the dimmed screen (outside the windows) closes the top one. */
  const onDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) wm.closeTop();
  };

  const shown = errorsLeft;

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-8 px-4 pt-4 md:px-8 md:pt-8 xl:hidden">
      {/* ---------- title ---------- */}
      <header className="flex items-start">
        {/* The desktop's sparkle cluster, left of the title; sized in em of text-display. */}
        <span
          aria-hidden="true"
          className="relative shrink-0 font-pixel text-display"
          style={{
            width: em(SPARKLES.box.w),
            height: em(SPARKLES.box.h),
            marginRight: em(-SPARKLES.overlap),
          }}
        >
          {(
            [
              [sparkleTop, SPARKLES.top],
              [sparkleBig, SPARKLES.big],
              [sparkleBottom, SPARKLES.bottom],
            ] as const
          ).map(([src, at], i) => (
            <Image
              key={src.src}
              src={src}
              alt=""
              unoptimized
              className="absolute h-auto animate-twinkle motion-reduce:animate-none"
              style={{ left: em(at.left), top: em(at.top), width: em(at.w), animationDelay: TWINKLE_DELAY[i] }}
            />
          ))}
        </span>
        <div className="flex min-w-0 flex-col gap-2">
          <h1
            className="font-pixel text-display text-ink"
            data-motion="type"
            data-order="0"
            style={{ marginTop: em(SPARKLES.drop) }}
          >
            {/* No cursor here: «Portfolio» fills the phone's width, a «_» would push it off the screen. */}
            <TypedText text="Portfolio" />
          </h1>
          <p className="font-mono text-lead text-ink">by Alisa Hordon (Xiao)</p>
          <p className="font-mono text-lead text-ink">UI/UX Designer</p>
        </div>
      </header>

      {/* ---------- info.exe ---------- */}
      <div data-motion="window" data-order="0.3">
      <Window title="info.exe" size="lg">
        <div className="relative flex flex-col gap-4 overflow-hidden bg-linear-to-b from-line to-canvas p-4">
          <Image
            src={infoDecor}
            alt=""
            unoptimized
            className="pointer-events-none absolute inset-0 size-full object-cover"
          />
          <div className="relative flex flex-col items-center gap-4">
            {/* Narrow like a speech bubble even on a tablet, not a full-width banner. */}
            <div style={{ maxWidth: BUBBLE_MAX_W }}>
              <SpeechBubble layout="chat" tailSide="bottom">
                Hi! I’m Alisa, or Xiao — a UI/UX designer. I make websites and
                mobile apps that are pretty, easy to use and just a little bit
                spooky. Don’t worry, I only bite bad UX.
              </SpeechBubble>
            </div>
            <WatchingBunny width={186} />
          </div>
          <nav
            className="relative grid grid-cols-2 justify-items-center gap-4 sm:flex sm:justify-around"
            aria-label="Projects"
          >
            {cases.map((c, i) => (
              <DesktopIcon
                key={c.slug}
                label={c.windowName}
                icon={FOLDER_ICONS[i]}
                onClick={() => wm.open(projectWin(c.slug), icons.current[c.slug])}
                expanded={wm.isOpen(projectWin(c.slug))}
                iconRef={(el) => {
                  icons.current[c.slug] = el;
                }}
              />
            ))}
          </nav>
        </div>
        {/* One width for all three: a full-width column on phones, three equal columns from sm. */}
        <div
          id={onDesktop === false ? "nav" : undefined}
          role="navigation"
          aria-label="Main"
          className="grid gap-3 sm:grid-flow-col sm:auto-cols-fr sm:self-center"
        >
          {/* Wrapper: the About me window flies out of this button. */}
          <span ref={aboutRef} className="flex">
            <Button
              size="lg"
              fullWidth
              onClick={() => wm.open("about", aboutRef.current)}
            >
              About me
            </Button>
          </span>
          {/* Wrapper: the explorer window flies out of this button. */}
          <span ref={myProjectsRef} className="flex">
            <Button
              size="lg"
              fullWidth
              onClick={() => wm.open("projects", myProjectsRef.current)}
            >
              My projects
            </Button>
          </span>
          {/* Wrapper: chat.exe flies out of this button. */}
          <span ref={contactRef} className="flex">
            <Button
              size="lg"
              fullWidth
              onClick={() => wm.open("contact", contactRef.current)}
            >
              Write me
            </Button>
          </span>
        </div>
      </Window>
      </div>

      {/* ---------- windows: a modal over the dimmed screen ---------- */}
      <dialog
        ref={dialogRef}
        aria-label={wm.top ? titleOf(wm.top, cases) : undefined}
        onCancel={onCancel}
        onClick={onDialogClick}
        className="m-auto max-h-none overflow-visible border-0 bg-transparent p-0 backdrop:bg-ink/70"
        /* Each window keeps its desktop width while the screen has room for it. */
        style={{
          width: `min(${wm.top === "about" ? ABOUT.width : wm.top === "contact" ? CHAT.width : PROJECT_W}px, 100vw - 32px)`,
        }}
      >
        <div className="grid items-start">
          {wm.openIds.map((id, i) => {
            const card = cases.find((c) => projectWin(c.slug) === id);
            return (
              <ManagedWindow
                key={id}
                wm={wm}
                id={id}
                label={titleOf(id, cases)}
                inert={id !== wm.top}
                /* Each newer window cascades down-right over the previous one, Win98 style. */
                className={`relative col-start-1 row-start-1 ${i > 0 ? "mt-8 ml-3 -mr-3" : ""}`}
              >
                {id === "about" ? (
                  /* Taller than a phone screen: the window scrolls inside, the outline still flies.
                     -mx-2 + p-2: room for the hover/focus frame, which the scroller would clip. */
                  <div className="-mx-2 max-h-svh overflow-y-auto p-2 py-4">
                    <AboutWindow
                      title="Alisa.exe"
                      avatar={avatar}
                      avatarBlink={avatarBlink}
                      facts={ABOUT_FACTS}
                      tools={ABOUT_TOOLS}
                      onClose={() => wm.close(id)}
                      closeOnly
                    >
                      {ABOUT_TEXT}
                    </AboutWindow>
                  </div>
                ) : id === "contact" ? (
                  /* The form is taller than a phone screen: it scrolls inside, like About me. */
                  <div className="-mx-2 max-h-svh overflow-y-auto p-2 py-4">
                    <ChatWindow
                      onSend={sendRequest}
                      failedText={FAILED_TEXT}
                      onClose={() => wm.close(id)}
                      closeOnly
                    />
                  </div>
                ) : card ? (
                  /* With the cover above the text it's taller than a small phone: scrolls inside. */
                  <div className="-mx-2 max-h-svh overflow-y-auto p-2 py-4">
                    <CaseWindow card={card} onClose={() => wm.close(id)} closeOnly />
                  </div>
                ) : (
                  /* "My projects" explorer: a Win98 folder window with the three project folders. */
                  <Window
                    title="My projects"
                    titleAs="h2"
                    onClose={() => wm.close(id)}
                    closeOnly
                  >
                    <p className="mx-3 border border-ink-muted bg-line px-2 font-mono text-caption text-ink">
                      C:\Alisa\projects
                    </p>
                    <ul
                      className="mx-3 flex flex-wrap justify-around gap-4 bg-line p-4"
                      aria-label="Project files"
                    >
                      {cases.map((c, i) => (
                        <li key={c.slug}>
                          <DesktopIcon
                            label={c.windowName}
                            icon={FOLDER_ICONS[i]}
                            onClick={() =>
                              wm.open(projectWin(c.slug), fileIcons.current[c.slug])
                            }
                            expanded={wm.isOpen(projectWin(c.slug))}
                            iconRef={(el) => {
                              fileIcons.current[c.slug] = el;
                            }}
                          />
                        </li>
                      ))}
                    </ul>
                  </Window>
                )}
              </ManagedWindow>
            );
          })}
        </div>
      </dialog>

      {/* ---------- contact: cmd.exe keeps its desktop width, never stretched ---------- */}
      <div className="w-full self-start" data-motion="window" style={{ maxWidth: TERMINAL.width }}>
        <Terminal email={EMAIL} messageHref="#contact" />
      </div>

      {/* ---------- Error windows: the same stack of six ---------- */}
      <div
        className="relative self-start"
        data-motion="window"
        style={{
          paddingLeft: (shown - 1) * STACK_STEP,
          paddingTop: (shown - 1) * STACK_STEP,
        }}
      >
        {laughing && (
          <div
            aria-hidden="true"
            className="absolute overflow-hidden"
            style={{
              left: 20,
              top: -LAUGH.peek - LAUGH.headroom,
              width: LAUGH.w,
              height: LAUGH.headroom + LAUGH.peek + LAUGH.belowEdge,
            }}
          >
            <div
              className="absolute left-0 animate-laugh-peek motion-reduce:animate-none"
              style={{ top: LAUGH.headroom }}
            >
              <Image
                src={bunnyLaugh}
                alt=""
                unoptimized
                width={LAUGH.w}
                height={LAUGH.h}
                className="animate-laugh-bounce motion-reduce:animate-none"
              />
            </div>
          </div>
        )}
        {Array.from({ length: shown }, (_, i) => {
          const front = i === shown - 1;
          return (
            <div
              key={i}
              className={front ? "relative" : "absolute"}
              style={
                front
                  ? { width: ERROR_W }
                  : {
                      left: i * STACK_STEP,
                      top: i * STACK_STEP,
                      width: ERROR_W,
                    }
              }
              aria-hidden={front ? undefined : true}
              inert={!front}
            >
              <ErrorWindow href="#contact" onClose={onCloseError} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
