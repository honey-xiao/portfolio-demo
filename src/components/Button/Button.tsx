"use client";

import { useId, type ReactNode } from "react";

export type ButtonSize = "md" | "lg";

export type ButtonProps = {
  /** Текст кнопки. */
  children: ReactNode;
  /**
   * Розмір. `md` — кнопки в картках і вікнах помилки (text-body),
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
};

const base =
  "inline-flex items-center justify-center whitespace-nowrap rounded-control font-sans text-ink " +
  "bg-canvas shadow-bevel " +
  "not-aria-disabled:hover:bg-line not-aria-disabled:active:shadow-bevel-pressed " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-accent " +
  "aria-disabled:cursor-not-allowed aria-disabled:bg-line aria-disabled:text-ink-muted aria-disabled:shadow-none";

const sizes: Record<ButtonSize, string> = {
  md: "px-4 py-2 text-body",
  lg: "px-6 py-3 text-lead",
};

/**
 * Піксельна кнопка в стилі Windows 98: світла фаска зверху-зліва, темна знизу-справа.
 * При натисканні фаска інвертується, на фокусі з клавіатури — пунктирний контур `accent`.
 */
export function Button({
  children,
  size = "md",
  href,
  onClick,
  disabled = false,
  disabledReason = "This action is not available yet.",
  type = "button",
}: ButtonProps) {
  const reasonId = useId();
  const className = `${base} ${sizes[size]}`;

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

  if (href) {
    return (
      <a className={className} href={href}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={className} onClick={onClick}>
      {children}
    </button>
  );
}
