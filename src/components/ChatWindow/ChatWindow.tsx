"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import chatDecor from "@/assets/hero/info-bg-decor.svg";
import { Button } from "@/components/Button/Button";
import {
  ChatMascot,
  type ChatMascotMood,
} from "@/components/ChatMascot/ChatMascot";
import {
  ErrorSummary,
  type ErrorSummaryItem,
} from "@/components/ErrorSummary/ErrorSummary";
import { ErrorIcon } from "@/components/TextField/ErrorIcon";
import { SpeechBubble } from "@/components/SpeechBubble/SpeechBubble";
import { TextField } from "@/components/TextField/TextField";
import { Window } from "@/components/Window/Window";
import {
  CONTACT_FIELDS,
  CONTACT_LIMITS,
  CONTACT_TRAP,
  isTrapped,
  validateContact,
  type ContactData,
  type ContactErrors,
} from "@/lib/contact";

type Message =
  | {
      id: number;
      from: "bot";
      text: string;
      mood: ChatMascotMood;
      /** The reply to a submit with errors: the error summary itself. */
      errors?: ErrorSummaryItem[];
    }
  | { id: number; from: "you"; data: ContactData };

type Status = "form" | "sending" | "sent";

/** What the mascot says when the window opens. */
const GREETING = [
  "Hi! I’m Mochi — I carry messages to Alisa.",
  "Leave your name, email and a few words below. She replies within 1 working day.",
];

const TYPING_MS = 700;

/** Field ids: the error summary links to them. */
const fieldId = (field: keyof ContactData) => `contact-${field}`;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export type ChatWindowProps = {
  /**
   * Надіслати заявку. Викликається лише з перевіреними даними (поля обрізані від пробілів)
   * і лише від людини: якщо заповнена пастка для ботів, `onSend` не викликається, а вікно
   * показує звичайну подяку.
   * Помилка (відхилений Promise) — форма лишається з введеним, зверушка розгублена,
   * над формою текст про збій відправки.
   */
  onSend: (data: ContactData) => void | Promise<void>;
  /** Відповідь зверушки після успішної відправки. @default «Thanks, {name}! Got your message — …» */
  sentText?: (name: string) => string;
  /**
   * Текст над формою, коли відправка не вдалася (`onSend` відхилив Promise).
   * @default «Your request wasn’t sent. Try again or write to Alisa directly»
   */
  failedText?: string;
  /** Назва у смузі заголовка. @default "chat.exe" */
  title?: string;
  /** Закрити вікно (хрестик у заголовку). */
  onClose?: () => void;
  /** Згорнути вікно в панель задач («_» у заголовку). Без нього «_» декоративна. */
  onMinimize?: () => void;
  /** Лише хрестик у заголовку, без «_» і «□» (на телефоні й планшеті, де вікна не згортаються). */
  closeOnly?: boolean;
  /** Адреса повної сторінки: «□» у заголовку відкриває її. Без неї «□» декоративна. */
  maximizeHref?: string;
  /** Через скільки мс без жодної дії зверушка засинає. @default 30000 */
  sleepAfter?: number;
  /**
   * Найбільша висота «екрана» чату, px. Вище — переписка й форма прокручуються всередині
   * вікна (на «столі» вікно не може вийти за його край). Без значення вікно росте разом із вмістом.
   */
  maxHeight?: number;
};

/**
 * Вікно `chat.exe` — форма заявки у вигляді переписки. Зверушка вітається й відповідає
 * з емоціями, а сама форма класична (правила курсу): три поля з мітками над ними, перевірка
 * після натискання «Send request», зведення помилок над формою, помилки біля полів,
 * введене не зникає. Після відправки форма стає повідомленням у переписці.
 */
export function ChatWindow({
  onSend,
  sentText = (name) =>
    `Thanks, ${name}! Got your message — Alisa will reply within 1 working day.`,
  failedText = "Your request wasn’t sent. Try again or write to Alisa directly",
  title = "chat.exe",
  onClose,
  onMinimize,
  closeOnly,
  maximizeHref,
  sleepAfter = 30_000,
  maxHeight,
}: ChatWindowProps) {
  const nextId = useRef(GREETING.length);
  const [messages, setMessages] = useState<Message[]>(() =>
    GREETING.map((text, id) => ({ id, from: "bot", text, mood: "listening" })),
  );
  const [typing, setTyping] = useState(false);
  const [mood, setMood] = useState<ChatMascotMood>("listening");
  const [status, setStatus] = useState<Status>("form");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [sendFailed, setSendFailed] = useState(false);
  const [formKey, setFormKey] = useState(0);
  /** A send in flight: a second click before React re-renders still sends only one request. */
  const sending = useRef(false);

  // Timers of the "typing…" pauses and of falling asleep; all cleared when the window closes.
  const typingTimer = useRef<number | undefined>(undefined);
  const sleepTimer = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      window.clearTimeout(typingTimer.current);
      window.clearTimeout(sleepTimer.current);
    },
    [],
  );

  /** The mascot "types" for a moment, then its message appears. */
  const say = (
    text: string,
    withMood: ChatMascotMood,
    errorList?: ErrorSummaryItem[],
  ) => {
    const post = () => {
      setTyping(false);
      setMessages((list) => [
        ...list,
        {
          id: nextId.current++,
          from: "bot",
          text,
          mood: withMood,
          errors: errorList,
        },
      ]);
    };
    window.clearTimeout(typingTimer.current);
    if (prefersReducedMotion()) return post();
    setTyping(true);
    typingTimer.current = window.setTimeout(post, TYPING_MS);
  };

  /** Any sign of life wakes the mascot up and restarts its sleep timer. */
  const wake = () => {
    window.clearTimeout(sleepTimer.current);
    // After a successful send the critter keeps partying: it never falls asleep.
    if (status === "sent") return;
    // Wakes up into the conversation it fell asleep in: errors still on the form → confused.
    const unresolved = sendFailed || Object.keys(errors).length > 0;
    if (mood === "asleep") setMood(unresolved ? "confused" : "listening");
    sleepTimer.current = window.setTimeout(() => setMood("asleep"), sleepAfter);
  };
  // Start the sleep timer when the window opens.
  useEffect(() => {
    sleepTimer.current = window.setTimeout(() => setMood("asleep"), sleepAfter);
    return () => window.clearTimeout(sleepTimer.current);
  }, [sleepAfter]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status !== "form" || sending.current) return;
    const form = new FormData(event.currentTarget);
    const raw = Object.fromEntries(
      CONTACT_FIELDS.map((f) => [f, String(form.get(f) ?? "")]),
    ) as ContactData;
    const found = validateContact(raw);
    setErrors(found);
    setSendFailed(false);
    // The critter's reply is the error summary: same texts as at the fields, links to them.
    const list = CONTACT_FIELDS.filter((f) => found[f]).map((f) => ({
      fieldId: fieldId(f),
      message: found[f]!,
    }));
    if (list.length) {
      setMood("confused");
      say(
        list.length === 1
          ? "Almost there — one field needs a fix:"
          : `Almost there — ${list.length} fields need a fix:`,
        "confused",
        list,
      );
      return;
    }

    const data = Object.fromEntries(
      CONTACT_FIELDS.map((f) => [f, raw[f].trim()]),
    ) as ContactData;
    setStatus("sending");
    sending.current = true;
    try {
      // Bot trap filled: the same "thanks" as a real send, but nothing goes out.
      if (!isTrapped(form.get(CONTACT_TRAP))) await onSend(data);
    } catch {
      sending.current = false;
      setStatus("form");
      setSendFailed(true);
      setMood("confused");
      return;
    }
    window.clearTimeout(sleepTimer.current);
    setStatus("sent");
    setMood("party");
    setMessages((list) => [
      ...list,
      { id: nextId.current++, from: "you", data },
    ]);
    say(sentText(data.name), "party");
  };

  const writeAgain = () => {
    sending.current = false;
    setStatus("form");
    setErrors({});
    setFormKey((k) => k + 1);
    setMood("listening");
    sleepTimer.current = window.setTimeout(() => setMood("asleep"), sleepAfter);
    say("Sure — here’s a fresh form.", "listening");
  };

  const lastBot = messages.findLast((m) => m.from === "bot")?.id;
  // Only the newest error reply is a live summary; older ones stay as plain words.
  const liveSummary =
    status === "form"
      ? messages.findLast((m) => m.from === "bot" && m.errors)?.id
      : undefined;

  return (
    <Window title={title} titleAs="h2" onClose={onClose} onMinimize={onMinimize} closeOnly={closeOnly} maximizeHref={maximizeHref}>
      {/* The chat "screen": light like info.exe, sunken into the window. */}
      <div
        className="relative flex flex-col gap-4 overflow-y-auto p-4 shadow-bevel-pressed"
        style={{
          maxHeight,
          /* info.exe clouds and sparkles, repeated down the chat, over the line → canvas
             gradient; "local" makes both scroll together with the messages. */
          backgroundImage: `url("${chatDecor.src}"), linear-gradient(to bottom, var(--color-line), var(--color-canvas))`,
          backgroundSize: "auto, auto",
          backgroundPosition: "center top, 0 0",
          backgroundRepeat: "repeat-y, no-repeat",
          backgroundAttachment: "local, local",
        }}
        onInput={wake}
        onPointerDown={wake}
        onKeyDown={wake}
      >
        {/* The log role sits on a wrapper: on the <ol> itself it would replace the list role. */}
        <div role="log" aria-label="Chat with Mochi" className="relative">
          <ol className="flex flex-col gap-3">
            {messages.map((m) =>
              m.from === "bot" ? (
                <li key={m.id} className="flex items-end gap-3">
                  {/* The newest message shows how the mascot feels right now. */}
                  <ChatMascot
                    mood={m.id === lastBot ? mood : m.mood}
                    width={56}
                  />
                  {m.errors && m.id === liveSummary ? (
                    <ErrorSummary
                      variant="bubble"
                      title={m.text}
                      errors={m.errors}
                    />
                  ) : (
                    <SpeechBubble layout="chat">
                      <p>
                        {/* An old error reply loses its list, so it ends with a full stop. */}
                        {m.errors ? m.text.replace(/:$/, ".") : m.text}
                      </p>
                    </SpeechBubble>
                  )}
                </li>
              ) : (
                <li key={m.id} className="flex flex-col items-end gap-2">
                  <p className="font-mono text-caption text-ink">
                    {m.data.name} · {m.data.email}
                  </p>
                  <p className="bg-accent px-3 py-2 font-sans text-body whitespace-pre-line text-on-accent">
                    {m.data.message}
                  </p>
                </li>
              ),
            )}
          </ol>
        </div>

        {typing && (
          <div className="relative flex items-end gap-3" aria-hidden="true">
            <ChatMascot mood={mood} width={56} />
            <SpeechBubble layout="chat">
              <span className="animate-caret font-mono motion-reduce:animate-none">
                • • •
              </span>
            </SpeechBubble>
          </div>
        )}

        {status === "sent" ? (
          <div className="relative flex justify-end">
            <Button onClick={writeAgain}>Write another message</Button>
          </div>
        ) : (
          <form
            key={formKey}
            noValidate
            onSubmit={onSubmit}
            aria-label="Contact request"
            className="relative flex flex-col gap-4 bg-surface p-4 shadow-bevel"
          >
            {sendFailed && (
              <p
                role="alert"
                className="flex items-center gap-2 font-sans text-body text-danger"
              >
                <ErrorIcon />
                {failedText}
              </p>
            )}
            <p className="font-sans text-body text-ink">
              All fields are required.
            </p>
            <TextField
              label="Your name"
              name="name"
              id={fieldId("name")}
              autoComplete="name"
              error={errors.name}
            />
            <TextField
              label="Your email"
              name="email"
              id={fieldId("email")}
              type="email"
              autoComplete="email"
              error={errors.email}
            />
            <TextField
              label="Your message"
              name="message"
              id={fieldId("message")}
              multiline
              hint={`Up to ${CONTACT_LIMITS.message} characters`}
              error={errors.message}
            />
            {/* Bot trap (honeypot): off screen, out of the Tab order, skipped by screen readers;
                the label is a fallback in case one reads it anyway. Not display:none — some bots
                skip hidden fields. */}
            <div aria-hidden="true" className="sr-only">
              <label htmlFor={`contact-${CONTACT_TRAP}`}>
                Leave this field empty
              </label>
              <input
                id={`contact-${CONTACT_TRAP}`}
                name={CONTACT_TRAP}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                defaultValue=""
              />
            </div>
            {/* Says "sending" out loud too: a changed button label alone isn't always read. */}
            <p role="status" className="sr-only">
              {status === "sending" ? "Sending your request…" : ""}
            </p>
            <div className="flex justify-end">
              <Button type="submit" busy={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send request"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Window>
  );
}
