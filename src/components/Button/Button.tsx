"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";

export type ButtonSize = "sm" | "md" | "lg";
export type ButtonVariant = "default" | "primary" | "task" | "menu" | "icon";

export type ButtonProps = {
  /** Текст кнопки. */
  children: ReactNode;
  /**
   * Розмір. `sm` — вузька кнопка міні-панелі на телефоні (text-body, менші бічні відступи,
   * висота під палець), `md` — кнопки в картках і вікнах помилки (text-body),
   * `lg` — головні кнопки першого екрана (text-lead).
   * @default "md"
   */
  size?: ButtonSize;
  /**
   * Якщо задано, кнопка стає посиланням `<a>`. Сторінку сайту (`/about`) відкриває без перезавантаження
   * (Link з Next.js), тож сторінки змінюються crossfade; `#секція`, `mailto:` і інші сайти — звичайне посилання.
   */
  href?: string;
  /** Дія по кліку для кнопки без `href`. */
  onClick?: () => void;
  /**
   * Недоступна кнопка: `aria-disabled="true"`, пласка, без фаски, текст `ink-muted`.
   * Лишається у фокусі з клавіатури, але не натискається; причину читає екранний читач
   * через `aria-describedby` (див. `disabledReason`). Для кнопки з `href` рендериться `<button>`.
   * @default false
   */
  disabled?: boolean;
  /**
   * Чому кнопка недоступна — пояснення для екранних читачів (`aria-describedby`).
   * @default "This action is not available yet."
   */
  disabledReason?: string;
  /** Тип для кнопки у формі. @default "button" */
  type?: "button" | "submit";
  /**
   * Дія вже виконується (стан loading), напр. форма надсилається: `aria-busy` і `aria-disabled`,
   * вигляд як у недоступної, повторне натискання нічого не робить (і не надсилає форму вдруге).
   * Кнопка лишається тим самим елементом, тож фокус з неї не злітає. Текст на час дії
   * («Sending…») задає батько в `children`.
   * @default false
   */
  busy?: boolean;
  /**
   * Вигляд. `default` — опукла кнопка з фаскою. `primary` — та сама кнопка, залита `accent`
   * з текстом `on-accent`, наведення — фон `ink`: єдина головна дія на екрані («Write me» на панелі
   * задач). `task` — кнопка відкритого вікна на панелі задач: як `default`, але вміст притиснутий
   * ліворуч, перед назвою — значок вікна (його дає батько), щоб вона читалася як вкладка вікна, а не як дія. `menu` — рядок меню (меню Start на панелі
   * задач): пласка, на всю ширину, текст зліва; наведення — фон `accent`, текст `on-accent`.
   * `icon` — лише піксельний значок без підкладки й фаски (кнопки плеєра): значок `ink`,
   * наведення й натиснута (`pressed`) — `accent`, при натисканні зсувається на піксель униз;
   * назву кнопки дає `sr-only` текст у `children`. Розмір не впливає: відступ 2 з усіх боків.
   * @default "default"
   */
  variant?: ButtonVariant;
  /**
   * Кнопка-перемикач у натиснутому стані (`aria-pressed`): фаска інвертована, фон `line`.
   * Так на панелі задач позначено активне вікно. Без значення кнопка не перемикач.
   */
  pressed?: boolean;
  /**
   * Кнопка відкриває меню чи панель (`aria-expanded`); відкрите — виглядає натиснутою.
   * Разом з нею — `controls`, id того, що вона відкриває.
   */
  expanded?: boolean;
  /** id елемента, який відкриває кнопка (`aria-controls`), разом з `expanded`. */
  /**
   * Кнопка веде на сторінку, де людина вже є: `aria-current="page"`, вдавлена фаска
   * і крапка «•» перед текстом (від `xl`: крапка відрізняє її від натиснутої кнопки активного вікна;
   * нижче `xl` кнопок вікон немає, а на вузькій кнопці міні-панелі для неї немає місця).
   * Лишається натискною. Для `default` і `primary`.
   * @default false
   */
  current?: boolean;
  controls?: string;
  /**
   * На всю ширину батька. Так роблять ряд кнопок однієї ширини (кнопки info.exe):
   * батько — сітка з рівними колонками, кожна кнопка заповнює свою.
   * @default false
   */
  fullWidth?: boolean;
};

/**
 * Hover and press change colour smoothly (200 ms); the keyboard focus outline is there at once
 * (no transition while focused), so it is never late.
 */
const smooth = "transition-colors duration-200 focus-visible:transition-none ";
const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-accent " +
  smooth;
const disabledLook =
  "aria-disabled:cursor-not-allowed aria-disabled:bg-line aria-disabled:text-ink-muted aria-disabled:shadow-none";

const raised =
  "inline-flex items-center gap-2 whitespace-nowrap rounded-control font-sans " +
  "not-aria-disabled:active:shadow-bevel-pressed ";
const plainFace =
  "text-ink not-aria-disabled:hover:bg-line " +
  // a toggle that is on, or an open menu: pressed in, like the Win98 taskbar
  "aria-pressed:bg-line aria-pressed:shadow-bevel-pressed aria-expanded:bg-line aria-expanded:shadow-bevel-pressed ";

const variants: Record<Exclude<ButtonVariant, "icon">, string> = {
  default: raised + "justify-center " + plainFace + focus + disabledLook,
  // on-accent on ink: 9.96:1
  primary:
    raised + "justify-center text-on-accent bg-accent not-aria-disabled:hover:bg-ink " + focus + disabledLook,
  task: raised + "justify-start " + plainFace + focus + disabledLook,
  menu:
    "flex w-full items-center justify-start whitespace-nowrap rounded-control font-sans text-ink " +
    "not-aria-disabled:hover:bg-accent not-aria-disabled:hover:text-on-accent " +
    "focus-visible:bg-accent focus-visible:text-on-accent " +
    // Below xl (phones, tablets) a menu row is a finger target: 12px above and below → 44px+ tall.
    "max-xl:py-3 " +
    focus +
    disabledLook,
};

const iconVariant =
  "inline-flex items-center justify-center rounded-control p-2 text-ink " +
  "not-aria-disabled:hover:text-accent not-aria-disabled:active:translate-y-px aria-pressed:text-accent " +
  focus +
  "aria-disabled:cursor-not-allowed aria-disabled:text-ink-muted";

/**
 * Bevel and face picked per render (two utilities for one property can't both sit in the class
 * list): the page you are on is pressed in, and a plain face turns `line`.
 */
function face(variant: ButtonVariant, current: boolean) {
  if (variant === "menu" || variant === "icon") return "";
  const bevel = current ? " shadow-bevel-pressed" : " shadow-bevel";
  if (variant === "primary") return bevel;
  return bevel + (current ? " bg-line" : " bg-canvas");
}

const sizes: Record<ButtonSize, string> = {
  // Narrow sideways, the same text and a finger-sized height: the quick bar on phones.
  sm: "px-2 py-3 text-body",
  md: "px-4 py-2 text-body",
  lg: "px-6 py-3 text-lead",
};

/**
 * Піксельна кнопка в стилі Windows 98: світла фаска зверху-зліва, темна знизу-справа.
 * При натисканні фаска інвертується, на фокусі з клавіатури — пунктирний контур `accent`.
 * Варіант `menu` — рядок меню; `pressed` і `expanded` — натиснутий стан перемикача чи
 * кнопки, що відкрила меню.
 */
export function Button({
  children,
  size = "md",
  href,
  onClick,
  disabled = false,
  disabledReason = "This action is not available yet.",
  type = "button",
  busy = false,
  variant = "default",
  pressed,
  expanded,
  controls,
  current = false,
  fullWidth = false,
}: ButtonProps) {
  const reasonId = useId();
  const className =
    variant === "icon"
      ? iconVariant
      : `${variants[variant]} ${sizes[size]}${fullWidth ? " w-full" : ""}${face(variant, current)}`;
  const ariaCurrent = current ? ("page" as const) : undefined;
  const content = current ? (
    <>
      {/* below xl there are no window buttons to confuse it with, and a phone button has no room */}
      <span aria-hidden="true" className="max-xl:hidden">
        •
      </span>
      {children}
    </>
  ) : (
    children
  );

  if (disabled) {
    return (
      <>
        {/* always type="button": an aria-disabled submit button would still submit the form */}
        <button type="button" className={className} aria-disabled="true" aria-describedby={reasonId}>
          {children}
        </button>
        <span id={reasonId} className="sr-only">
          {disabledReason}
        </span>
      </>
    );
  }

  if (busy) {
    // The same <button> as below, so React keeps the element and its focus; type="button" so
    // a second press can't submit the form again while the first request is on its way.
    return (
      <button type="button" className={className} aria-disabled="true" aria-busy="true">
        {children}
      </button>
    );
  }

  if (href) {
    // A page of the site («/about»): opened without reloading, so the pages crossfade into each other.
    // Anything else (#section, mailto:, another site) stays a plain link.
    const page = href.startsWith("/") && !href.startsWith("//");
    const Anchor = page ? Link : "a";
    return (
      <Anchor className={className} href={href} aria-current={ariaCurrent}>
        {content}
      </Anchor>
    );
  }

  return (
    <button
      type={type}
      className={className}
      onClick={onClick}
      aria-pressed={pressed}
      aria-expanded={expanded}
      aria-controls={controls}
      aria-current={ariaCurrent}
    >
      {content}
    </button>
  );
}
