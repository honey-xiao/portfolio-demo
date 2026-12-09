import Image from "next/image";
import type { ReactNode } from "react";
import ctrlMin from "@/assets/hero/ctrl-cmd-min.svg";
import ctrlMax from "@/assets/hero/ctrl-cmd-max.svg";
import ctrlClose from "@/assets/hero/ctrl-cmd-close.svg";
import statusDot from "@/assets/hero/status-dot.svg";
import { jetbrainsMono } from "@/app/fonts";
import { windowStates } from "@/components/Window/Window";

export type TerminalProps = {
  /** Назва в рамці заголовка. @default "cmd.exe" */
  title?: string;
  /**
   * Пошта для рядка `email:` і кнопки «Send message». Без неї вікно не показує контакт —
   * лише `children` (так зроблено заметки fun facts на сторінці «Про мене»).
   */
  email?: string;
  /** Свій вміст під заголовком, замість рядків контакту (напр. факт у заметці). */
  children?: ReactNode;
  /** Формат роботи. @default "full-time" */
  lookingFor?: string;
  /** Статус пошуку. @default "available" */
  status?: string;
  /**
   * Куди веде «[ Send message ]»: на сайті — `#contact` (відкриває вікно чату chat.exe).
   * @default `mailto:${email}`
   */
  messageHref?: string;
};

/**
 * Keyboard focus on the links inside the dark window: a dashed `line` outline.
 * Not `accent`: on the `ink` background it gives only 2.08:1, `line` gives 9.37:1 (3:1 needed).
 */
const linkFocus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-line";

/**
 * Темне вікно cmd.exe з контактом: формат роботи, статус, пошта і кнопка «Send message».
 * З `children` замість `email` — темна заметка зі своїм текстом (fun facts на «Про мене»).
 * Рядки команд набрані декоративним JetBrains Mono (не токен).
 * Стани як у Window: наведення — суцільна рамка `accent`, фокус усередині — пунктирна.
 * Посилання всередині (пошта, «Send message») на фокусі з клавіатури — пунктир `line`.
 */
export function Terminal({
  title = "cmd.exe",
  email,
  children,
  lookingFor = "full-time",
  status = "available",
  messageHref = `mailto:${email}`,
}: TerminalProps) {
  const lines = `flex flex-col gap-2 pl-6 text-caption ${jetbrainsMono.className}`;
  return (
    <div className={windowStates}>
      <div className="flex flex-col items-end gap-4 border border-line bg-ink p-2 pb-3 text-line drop-shadow-window">
        <div className="flex w-full flex-col gap-4">
          <div data-window-titlebar="" className="flex w-full items-center gap-2" aria-hidden="true">
            {/* Same height as the control buttons beside it (size-8). */}
            <p className="flex h-8 min-w-0 flex-1 items-center justify-center border border-line px-2 font-terminal text-heading whitespace-nowrap">
              {title}
            </p>
            <Image src={ctrlMin} alt="" unoptimized className="size-8" />
            <Image src={ctrlMax} alt="" unoptimized className="size-8" />
            <span className="flex size-8 items-center justify-center border border-line">
              <Image src={ctrlClose} alt="" unoptimized className="size-6" />
            </span>
          </div>
          {children && <div className={lines}>{children}</div>}
          {email && (
            <div className={lines}>
              <p>{"C:\\Alisa> hire_me"}</p>
              <p>{`> looking for: ${lookingFor}`}</p>
              <p className="flex items-center gap-2">
                {`> status: ${status}`}
                <Image src={statusDot} alt="" unoptimized />
              </p>
              <p>
                {"> email: "}
                <a
                  href={`mailto:${email}`}
                  className={`hover:underline ${linkFocus} max-xl:relative max-xl:after:absolute max-xl:after:inset-x-0 max-xl:after:-inset-y-4`}
                >
                  {email}
                </a>
              </p>
              <p>
                {"> "}
                <span className="animate-caret motion-reduce:animate-none">_</span>
              </p>
            </div>
          )}
        </div>
        {email && (
          <a
            href={messageHref}
            className={`pr-6 text-body whitespace-nowrap text-canvas hover:text-line ${linkFocus} max-xl:relative max-xl:after:absolute max-xl:after:inset-x-0 max-xl:after:-inset-y-3 ${jetbrainsMono.className}`}
          >
            [ Send message ]
          </a>
        )}
      </div>
    </div>
  );
}
