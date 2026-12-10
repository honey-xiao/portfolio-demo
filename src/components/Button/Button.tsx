"use client";

import { useId, type ReactNode } from "react";

export type ButtonSize = "sm" | "md" | "lg";
export type ButtonVariant = "default" | "menu" | "icon";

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
  /** Якщо задано, кнопка стає посиланням `<a>` (перехід на секцію, mailto:). */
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
   * Вигляд. `default` — опукла кнопка з фаскою. `menu` — рядок меню (меню Start на панелі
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
  controls?: string;
  /**
   * На всю ширину батька. Так роблять ряд кнопок однієї ширини (кнопки info.exe):
   * батько — сітка з рівними колонками, кожна кнопка заповнює свою.
   * @default false
   */
  fullWidth?: boolean;
};

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-accent ";
const disabledLook =
  "aria-disabled:cursor-not-allowed aria-disabled:bg-line aria-disabled:text-ink-muted aria-disabled:shadow-none";

const variants: Record<Exclude<ButtonVariant, "icon">, string> = {
  default:
    "inline-flex items-center justify-center whitespace-nowrap rounded-control font-sans text-ink " +
    "bg-canvas shadow-bevel " +
    "not-aria-disabled:hover:bg-line not-aria-disabled:active:shadow-bevel-pressed " +
    // a toggle that is on, or an open menu: pressed in, like the Win98 taskbar
    "aria-pressed:bg-line aria-pressed:shadow-bevel-pressed aria-expanded:bg-line aria-expanded:shadow-bevel-pressed " +
    focus +
    disabledLook,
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
  fullWidth = false,
}: ButtonProps) {
  const reasonId = useId();
  const className =
    variant === "icon"
      ? iconVariant
      : `${variants[variant]} ${sizes[size]}${fullWidth ? " w-full" : ""}`;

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
    return (
      <a className={className} href={href}>
        {children}
      </a>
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
    >
      {children}
    </button>
  );
}
