"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import iconAbout from "@/assets/contact/icon-about.svg";
import iconDesktop from "@/assets/contact/icon-desktop.svg";
import iconProjects from "@/assets/contact/icon-projects.svg";
import { Button } from "@/components/Button/Button";
import { ChatWindow } from "@/components/ChatWindow/ChatWindow";
import { DesktopIcon } from "@/components/DesktopIcon/DesktopIcon";
import { TypedText } from "@/components/motion/TypedText";
import { Window } from "@/components/Window/Window";
import { siteQuickItems, usePageTaskbar } from "@/components/sections/SiteFooter";
import { CONTACT_EMAIL } from "@/lib/contact";
import { FAILED_TEXT, LINKS, OWNER, sendRequest } from "@/lib/site";

type Fact = { label: string; value: string };

/** What a recruiter wants to know before writing — the part the home page doesn't have. */
const GROUPS: { title: string; facts: Fact[] }[] = [
  {
    title: "The job I’m after",
    facts: [
      { label: "looking for", value: "A full-time role in a product team" },
      { label: "i design", value: "Mobile apps and web products for business" },
      { label: "works", value: "Remote, on-site or hybrid — all good" },
      { label: "open to roles in", value: "Slovakia, Ukraine, Czechia and Austria" },
      { label: "can start", value: "Right away" },
      {
        label: "relocation",
        value:
          "Not within Slovakia. Czechia or Ukraine — let’s discuss. Austria — open to talk, but most likely not.",
      },
    ],
  },
  {
    title: "About me",
    facts: [
      { label: "based in", value: "Bratislava, Slovakia · CET (UTC+1)" },
      { label: "speaks", value: "Ukrainian, English, Slovak" },
    ],
  },
  {
    title: "Writing to me",
    facts: [
      { label: "replies", value: "Within 1 working day" },
      { label: "good to mention", value: "The role, the team and a link to the product" },
    ],
  },
];

/* min-h-6: a standalone link is at least 24px tall to tap. */
const link =
  "inline-flex min-h-6 items-center font-sans text-body text-ink underline underline-offset-2 hover:decoration-2 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-accent";

/** How long «Copied!» stays on the button, ms. */
const COPIED_MS = 2000;

/**
 * «Copy email»: puts the address on the clipboard. The button says «Copied!» for a moment and
 * screen readers hear it from the status line; if the browser refuses, the line asks to copy
 * the address by hand.
 */
function CopyEmail() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setState("copied");
      timer.current = window.setTimeout(() => setState("idle"), COPIED_MS);
    } catch {
      setState("failed");
    }
  };

  return (
    <>
      <Button onClick={copy}>{state === "copied" ? "Copied!" : "Copy email"}</Button>
      <p role="status" className={state === "failed" ? "w-full font-sans text-body text-ink" : "sr-only"}>
        {state === "copied" && "Email copied"}
        {state === "failed" && "Couldn’t copy — select the address and copy it yourself."}
      </p>
    </>
  );
}

/**
 * Сторінка «Контакти» (`/contact`) — ще один «стіл»: зліва іконка «Desktop» (назад на головну),
 * далі вікно chat.exe (та сама форма, що на головній, приблизно тієї ж ширини) і вікно
 * «read_me.txt» з тим, що рекрутеру варто знати до листа, — трьома групами в темних блоках
 * у стилі cmd.exe, як анкета в About me. Унизу — та сама панель задач, що на головній.
 */
export function ContactPage() {
  const router = useRouter();
  const startItems = [
    { label: "Desktop", onSelect: () => router.push("/") },
    { label: "About me", onSelect: () => router.push("/about") },
    { label: "My projects", onSelect: () => router.push("/work") },
    { label: "Write me", onSelect: () => document.getElementById("contact-name")?.focus() },
  ];
  // The footer lives in the layout: the page buttons next to Start, «Write me» marked as here
  // (it puts the cursor into the form instead of reloading the page).
  usePageTaskbar({ startItems, quickItems: siteQuickItems("contact", { writeMe: startItems[3].onSelect }) });

  return (
    <>
      {/* A desktop: chat.exe and read_me.txt, the desktop icons under read_me.txt. From md two
          equal columns; from xl three — chat.exe takes one (≈ the home desktop's chat.exe width),
          read_me.txt two, with its groups side by side, so the form never stretches. */}
      <div className="mx-auto grid w-full max-w-content items-start gap-8 px-4 pt-4 pb-section md:grid-cols-2 md:px-8 md:pt-8 xl:grid-cols-3">
        {/* ---------- heading: a cmd.exe prompt ---------- */}
        <header className="flex flex-col gap-2 md:col-span-2 xl:col-span-3">
          <h1 className="font-terminal text-title text-ink" data-motion="type" data-order="0">
            {/* Screen readers and search get plain words; the prompt is the picture of them. */}
            <span className="sr-only">Write me — {OWNER}, UI/UX designer. </span>
            <TypedText text="C:\Alisa> write_me" caret="blink" />
          </h1>
          <p className="font-sans text-body text-ink">
            Tell me about the role — I reply within 1 working day.
          </p>
        </header>

        {/* ---------- the form ---------- */}
        <section id="contact" aria-label="Contact form" className="min-w-0" data-motion="window" data-order="0.2">
          <ChatWindow
            onSend={sendRequest}
            failedText={FAILED_TEXT}
            onClose={() => router.push("/")}
          />
        </section>

        {/* ---------- what to know before writing ---------- */}
        <section id="before-you-write" aria-label="Before you write" className="flex min-w-0 flex-col gap-8 xl:col-span-2">
          {/* A short title: window titles never wrap, and a long one with its buttons is wider than a phone. */}
          <div data-motion="window" data-order="0.35">
          <Window title="read_me.txt" titleAs="h2">
            <p className="px-3 font-sans text-body text-ink">
              Hi! A few things that help before you write:
            </p>
            {/* Narrow window: groups one under another. Wide (≥ 42rem): two columns — the job on the
                left, the rest on the right. */}
            <div className="@container">
            <div className="grid gap-3 @2xl:grid-cols-2">
            {GROUPS.map((group, i) => (
              <div key={group.title} className={`flex flex-col gap-2 px-3 ${i === 0 ? "@2xl:row-span-3" : ""}`}>
                <h3 className="border-b border-line pb-2 font-pixel text-lead text-ink">{group.title}</h3>
                {/* A dark, sunken cmd.exe block — the same look as the facts in About me. */}
                <dl className="flex flex-col bg-ink p-3 font-mono text-line shadow-bevel-pressed">
                  {group.facts.map((fact) => (
                    <div
                      key={fact.label}
                      className="grid grid-cols-5 gap-3 border-b border-line/25 py-2 first:pt-0 last:border-b-0 last:pb-0"
                    >
                      <dt className="col-span-2 text-caption">&gt; {fact.label}</dt>
                      <dd className="col-span-3 font-sans text-body">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
            <div className="flex flex-col gap-3 px-3">
              <h3 className="border-b border-line pb-2 font-pixel text-lead text-ink">Or find me here</h3>
              {/* Email: the address opens the mail app; the button copies it. */}
              <div className="flex flex-wrap items-center gap-3">
                <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
                  {CONTACT_EMAIL}
                </a>
                <CopyEmail />
              </div>
              <ul aria-label="Other channels" className="flex flex-wrap gap-4">
                {LINKS.filter((l) => l.label !== "Email").map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className={link}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            </div>
            </div>
          </Window>
          </div>

          {/* ---------- desktop icons: back to the home desktop and its windows ---------- */}
          <nav aria-label="Desktop" className="flex flex-wrap items-end gap-8">
            {/* One set by Alisa: monitor, star, bunny — pixel art on one 140×170 frame in ink
                (the monitor's screen in accent). 56px wide: each art pixel is exactly 4 screen px. */}
            <DesktopIcon label="Desktop" icon={iconDesktop} iconWidth={56} onClick={() => router.push("/")} />
            <DesktopIcon label="My projects" icon={iconProjects} iconWidth={56} onClick={() => router.push("/work")} />
            <DesktopIcon label="About me" icon={iconAbout} iconWidth={56} onClick={() => router.push("/about")} />
          </nav>
        </section>
      </div>
    </>
  );
}
