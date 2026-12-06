"use client";

import Image from "next/image";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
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
import {
  ProjectWindow,
  type ProjectKind,
} from "@/components/ProjectWindow/ProjectWindow";
import { SpeechBubble } from "@/components/SpeechBubble/SpeechBubble";
import { Taskbar, type TaskbarLink } from "@/components/Taskbar/Taskbar";
import { Terminal } from "@/components/Terminal/Terminal";
import { CONTACT_EMAIL, type ContactData } from "@/lib/contact";
import { sendContact } from "@/lib/sendContact";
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

/*
 * Footer links (the taskbar tray and the bottom of the Start menu). A link shows up once its
 * address is filled in.
 */
const LINKEDIN_URL = "https://www.linkedin.com/in/alisa-hordon/";
const BEHANCE_URL = "https://www.behance.net/alisahordon";
const LINKS: TaskbarLink[] = [
  { label: "LinkedIn", href: LINKEDIN_URL },
  { label: "Behance", href: BEHANCE_URL },
  { label: "Email", href: `mailto:${EMAIL}` },
].filter((link) => link.href);
const OWNER = "Alisa Hordon (Xiao)";

const INFO = { left: 28, top: 28, width: 878, screenH: 392 };
const TERMINAL = { left: 1062, top: 28, width: 350 };
const PROJECT_W = 350;
const ERROR_W = 208;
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
 * size (the desktop title is 200px), so the same picture shrinks with the title.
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

type ProjectId = "lorry" | "folio" | "vsl";

/** Window ids are also their addresses: `/#project-folio` opens Folio. */
type WinId = `project-${ProjectId}` | "projects" | "about" | "contact";
/** Everything that can be dragged on the desktop: the managed windows and the desktop's own. */
type DragId = WinId | "info" | "terminal" | `error-${number}`;
const projectWin = (id: ProjectId): WinId => `project-${id}`;

type Project = {
  id: ProjectId;
  title: string;
  path: string;
  kind: ProjectKind;
  /** Where the window lands on the desktop: a cascade under cmd.exe. */
  left: number;
  top: number;
  description: ReactNode;
};

/** Opening order: VSL opens last so it ends up in front. */
const PROJECTS: Project[] = [
  {
    id: "lorry",
    title: "LorryDesk.exe",
    path: "web > logistics platform",
    kind: "web",
    left: 880,
    top: 290,
    description:
      "My first big project: a web platform for a logistics business. So many screens. Client project, in progress.",
  },
  {
    id: "folio",
    title: "Folio.app",
    path: "mobile > book discussion app",
    kind: "mobile",
    left: 940,
    top: 360,
    description: (
      <>
        A book club app with a careful anti-spoiler system and a guilt-free
        loyalty program.
        <br />
        GoIT course project, done solo — research to final UI.
      </>
    ),
  },
  {
    id: "vsl",
    title: "VSL.app",
    path: "mobile > audiobook app for a publisher",
    kind: "mobile",
    left: 1000,
    top: 430,
    description:
      "Audiobook app for Old Lion Publishing House: five simple steps from “ooh, this one” to listening or reading. Partnership project.",
  },
];

const FOLDERS = [
  { id: "lorry", label: "LorryDesk.exe", icon: folderAbout },
  { id: "folio", label: "Folio.app", icon: folderProjects },
  { id: "vsl", label: "VSL.app", icon: folderContacts },
] as const;

const DESKTOP_WINDOWS: WinId[] = [
  ...PROJECTS.map((p) => projectWin(p.id)),
  "about",
  "contact",
];
const STACKED_WINDOWS: WinId[] = [...DESKTOP_WINDOWS, "projects"];

const projectOf = (id: WinId) => PROJECTS.find((p) => projectWin(p.id) === id);
const titleOf = (id: WinId) =>
  id === "projects"
    ? "My projects"
    : id === "about"
      ? "Alisa.exe — Properties"
      : id === "contact"
        ? "chat.exe"
        : (projectOf(id)?.title ?? "");

/** Taskbar button text: the window title, About me shortened to fit. */
const taskbarTitleOf = (id: WinId) => (id === "about" ? "Alisa.exe" : titleOf(id));

/**
 * Opens a window in whichever layout is on screen, through its address: each layout's window
 * manager listens to `/#<id>`. Clearing the hash first makes a repeat of the same address count.
 */
const showByAddress = (id: WinId) => {
  const { pathname, search, hash } = window.location;
  if (hash === `#${id}`) window.history.replaceState(window.history.state, "", pathname + search);
  window.location.hash = id;
};

/*
 * Contact request: the Server Action emails it to Alisa through Resend (src/lib/sendContact.ts).
 * Any failure (no key, an exception, an error from Resend) comes back as ok: false → the form
 * keeps everything typed and shows FAILED_TEXT above it.
 */
const sendRequest = async (data: ContactData) => {
  const { ok } = await sendContact(data);
  if (!ok) throw new Error("Contact request not sent");
};
const FAILED_TEXT = `Your request wasn’t sent. Try again or write to Alisa at ${EMAIL}`;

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
 */
export function Hero() {
  const { ref, scale } = useStageScale();
  const onDesktop = useIsDesktop();
  const wm = useWindowManager({
    ids: DESKTOP_WINDOWS,
    scale,
    media: DESKTOP_MEDIA,
  });
  const folderIcons = useRef<
    Partial<Record<ProjectId, HTMLImageElement | null>>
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
  /** "My projects" on the desktop: all three windows fly out one after another. */
  const openAllProjects = () => {
    timers.current.forEach(clearTimeout);
    PROJECTS.forEach((p, i) => {
      timers.current.push(
        window.setTimeout(
          () => wm.open(projectWin(p.id), folderIcons.current[p.id]),
          i * CASCADE_DELAY,
        ),
      );
    });
  };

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

  /** Start menu: on the desktop straight through its window manager, else by address. */
  const isDesktop = () => window.matchMedia(DESKTOP_MEDIA).matches;
  const startItems = [
    {
      label: "About me",
      onSelect: () => (isDesktop() ? wm.open("about") : showByAddress("about")),
    },
    {
      label: "My projects",
      onSelect: () => (isDesktop() ? openAllProjects() : showByAddress("projects")),
    },
    {
      label: "Write me",
      onSelect: () => (isDesktop() ? wm.open("contact") : showByAddress("contact")),
    },
  ];
  /** Quick bar on phones and tablets: the same three actions under short names. */
  const quickItems = [
    { label: "About", onSelect: startItems[0].onSelect },
    { label: "Projects", onSelect: startItems[1].onSelect },
    { label: "Write me", onSelect: startItems[2].onSelect },
  ];
  /** Taskbar button: a minimized window comes back, the front one minimizes, others come up. */
  const onTaskbarWindow = (id: string) => {
    const win = id as WinId;
    if (wm.isMinimized(win)) wm.restore(win);
    else if (wm.top === win) wm.minimize(win);
    else wm.front(win);
  };

  return (
    <>
    <section
      id="hero"
      className="w-full bg-canvas pb-section"
      aria-label="Alisa Hordon (Xiao) — UI/UX designer portfolio"
    >
      {/* Below 1280px the desktop is too small to read: windows stack in a column instead. */}
      <HeroStacked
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
                  {FOLDERS.map((f) => (
                    <DesktopIcon
                      key={f.id}
                      label={f.label}
                      icon={f.icon}
                      iconWidth={96}
                      onClick={() =>
                        wm.open(projectWin(f.id), folderIcons.current[f.id])
                      }
                      expanded={wm.isOpen(projectWin(f.id))}
                      iconRef={(el) => {
                        folderIcons.current[f.id] = el;
                      }}
                    />
                  ))}
                </nav>
                {/* The bunny introduces Alisa: this is also the positioning statement. */}
                <div className="absolute" style={{ left: 188, top: 90, width: 400 }}>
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
            className="absolute"
            style={{ left: 418, top: 654 }}
          />
          <Image
            src={sparkleTop}
            alt=""
            unoptimized
            className="absolute"
            style={{ left: 325, top: 629 }}
          />
          <Image
            src={sparkleBottom}
            alt=""
            unoptimized
            className="absolute"
            style={{ left: 340, top: 787 }}
          />
          <h1
            className="absolute font-pixel text-display whitespace-nowrap text-ink"
            style={{ left: 529, top: 751 }}
          >
            Portfolio
          </h1>
          <p
            className="absolute font-mono text-lead whitespace-nowrap text-ink"
            style={{ left: 540, top: 958 }}
          >
            by Alisa Hordon (Xiao)
          </p>
          <p
            className="absolute font-mono text-lead whitespace-nowrap text-ink"
            style={{ left: 1245, top: 953 }}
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
            label={titleOf("about")}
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
            >
              {ABOUT_TEXT}
            </AboutWindow>
          </ManagedWindow>

          {/* ---------- chat.exe: the contact form ---------- */}
          <ManagedWindow
            wm={wm}
            id="contact"
            label={titleOf("contact")}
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
              maxHeight={CHAT.screenH}
            />
          </ManagedWindow>

          {/* ---------- project windows (open from the folders or "My projects") ---------- */}
          {PROJECTS.map((p) => {
            const id = projectWin(p.id);
            return (
              <ManagedWindow
                key={id}
                wm={wm}
                id={id}
                label={p.title}
                className="absolute"
                style={{
                  ...drag.place(id, p),
                  width: PROJECT_W,
                  zIndex: wm.zIndex(id),
                }}
                onPointerDown={(e) => {
                  wm.front(id);
                  drag.onPointerDown(id, p)(e);
                }}
                onFocus={() => wm.front(id)}
              >
                <ProjectWindow
                  title={p.title}
                  path={p.path}
                  kind={p.kind}
                  description={p.description}
                  onClose={() => wm.close(id)}
                  onMinimize={() => wm.minimize(id)}
                />
              </ManagedWindow>
            );
          })}
        </div>
      </div>
    </section>
    <Taskbar
      startItems={startItems}
      quickItems={quickItems}
      links={LINKS}
      owner={OWNER}
      windows={wm.taskOrder.map((id) => ({
        id,
        title: taskbarTitleOf(id),
        minimized: wm.isMinimized(id),
        active: wm.top === id,
      }))}
      onWindowClick={onTaskbarWindow}
      windowRef={(id) => wm.dockRef(id as WinId)}
    />
    </>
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
  errorsLeft,
  laughing,
  onCloseError,
}: {
  errorsLeft: number;
  laughing: boolean;
  onCloseError: () => void;
}) {
  const wm = useWindowManager({
    ids: STACKED_WINDOWS,
    media: STACKED_MEDIA,
    backButton: true,
  });
  const onDesktop = useIsDesktop();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const myProjectsRef = useRef<HTMLSpanElement>(null);
  const aboutRef = useRef<HTMLSpanElement>(null);
  const contactRef = useRef<HTMLSpanElement>(null);
  const icons = useRef<Partial<Record<ProjectId, HTMLImageElement | null>>>({});
  const fileIcons = useRef<Partial<Record<ProjectId, HTMLImageElement | null>>>(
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
          ).map(([src, at]) => (
            <Image
              key={src.src}
              src={src}
              alt=""
              unoptimized
              className="absolute h-auto"
              style={{ left: em(at.left), top: em(at.top), width: em(at.w) }}
            />
          ))}
        </span>
        <div className="flex min-w-0 flex-col gap-2">
          <h1
            className="font-pixel text-display text-ink"
            style={{ marginTop: em(SPARKLES.drop) }}
          >
            Portfolio
          </h1>
          <p className="font-mono text-lead text-ink">by Alisa Hordon (Xiao)</p>
          <p className="font-mono text-lead text-ink">UI/UX Designer</p>
        </div>
      </header>

      {/* ---------- info.exe ---------- */}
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
            {FOLDERS.map((f) => (
              <DesktopIcon
                key={f.id}
                label={f.label}
                icon={f.icon}
                onClick={() => wm.open(projectWin(f.id), icons.current[f.id])}
                expanded={wm.isOpen(projectWin(f.id))}
                iconRef={(el) => {
                  icons.current[f.id] = el;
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

      {/* ---------- windows: a modal over the dimmed screen ---------- */}
      <dialog
        ref={dialogRef}
        aria-label={wm.top ? titleOf(wm.top) : undefined}
        onCancel={onCancel}
        onClick={onDialogClick}
        className="m-auto max-h-none overflow-visible border-0 bg-transparent p-0 backdrop:bg-ink/70"
        /* About me and the chat are wider than the project windows. */
        style={{
          width: `min(${wm.top === "about" ? ABOUT.width : wm.top === "contact" ? CHAT.width : PROJECT_W}px, 100vw - 32px)`,
        }}
      >
        <div className="grid items-start">
          {wm.openIds.map((id, i) => {
            const project = projectOf(id);
            return (
              <ManagedWindow
                key={id}
                wm={wm}
                id={id}
                label={titleOf(id)}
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
                ) : project ? (
                  <ProjectWindow
                    title={project.title}
                    path={project.path}
                    kind={project.kind}
                    description={project.description}
                    onClose={() => wm.close(id)}
                    closeOnly
                  />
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
                      {FOLDERS.map((f) => (
                        <li key={f.id}>
                          <DesktopIcon
                            label={f.label}
                            icon={f.icon}
                            onClick={() =>
                              wm.open(projectWin(f.id), fileIcons.current[f.id])
                            }
                            expanded={wm.isOpen(projectWin(f.id))}
                            iconRef={(el) => {
                              fileIcons.current[f.id] = el;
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
      <div className="w-full self-start" style={{ maxWidth: TERMINAL.width }}>
        <Terminal email={EMAIL} messageHref="#contact" />
      </div>

      {/* ---------- Error windows: the same stack of six ---------- */}
      <div
        className="relative self-start"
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
