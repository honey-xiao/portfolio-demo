"use client";

import { useEffect, useId, useRef } from "react";
import { SpeechBubble } from "@/components/SpeechBubble/SpeechBubble";
import { ErrorIcon } from "@/components/TextField/ErrorIcon";

export type ErrorSummaryItem = {
  /** `id` поля з помилкою: посилання веде до нього й ставить у нього курсор. */
  fieldId: string;
  /** Текст помилки — такий самий, як біля поля. */
  message: string;
};

export type ErrorSummaryProps = {
  /** Помилки в порядку полів у формі. Порожній список — зведення не показується. */
  errors: ErrorSummaryItem[];
  /** Заголовок зведення. @default "Fix these fields:" */
  title?: string;
  /**
   * Вигляд: `box` — окрема рамка `danger` над формою; `bubble` — репліка зверушки в чаті
   * (рамка `accent`, заголовок `ink`), щоб зведення не дублювало її відповідь.
   * @default "box"
   */
  variant?: "box" | "bubble";
};

const look = {
  box: {
    root: "gap-3 rounded-control border-2 border-danger bg-canvas p-4",
    title: "text-lead text-danger",
  },
  bubble: {
    root: "gap-2",
    title: "text-body text-ink",
  },
};

/**
 * Зведення помилок над формою: заголовок і список посилань на поля з проблемами.
 * Зʼявляється після натискання кнопки, одразу отримує фокус (скрінрідер читає його першим),
 * клік по пункту ставить курсор у потрібне поле. Тексти — ті самі, що й біля полів.
 */
export function ErrorSummary({
  errors,
  title = "Fix these fields:",
  variant = "box",
}: ErrorSummaryProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // Every new submit with errors brings a new list: move focus here so it's read first.
  useEffect(() => {
    if (errors.length) ref.current?.focus();
  }, [errors]);

  if (!errors.length) return null;

  const content = (
    <div className={`flex flex-col ${look[variant].root}`}>
      <p id={titleId} className={`flex items-center gap-2 font-sans ${look[variant].title}`}>
        <span className="text-danger">
          <ErrorIcon />
        </span>
        {title}
      </p>
      <ul className="flex flex-col gap-2">
        {errors.map((e) => (
          <li key={e.fieldId}>
            <a
              href={`#${e.fieldId}`}
              // Focus the field without touching the address: the site uses `/#<id>` for windows.
              onClick={(event) => {
                const field = document.getElementById(e.fieldId);
                if (!field) return;
                event.preventDefault();
                field.focus();
                field.scrollIntoView({ block: "center", behavior: "smooth" });
              }}
              className="font-sans text-body text-danger underline hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-accent"
            >
              {e.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      aria-labelledby={titleId}
      className="focus:outline-2 focus:outline-offset-2 focus:outline-dashed focus:outline-accent"
    >
      {/* In the chat the summary is the critter's reply, so it gets the same pixel bubble. */}
      {variant === "bubble" ? <SpeechBubble layout="chat">{content}</SpeechBubble> : content}
    </div>
  );
}
