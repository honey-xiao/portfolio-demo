import Image from "next/image";
import ctrlMin from "@/assets/hero/ctrl-cmd-min.svg";
import ctrlMax from "@/assets/hero/ctrl-cmd-max.svg";
import ctrlClose from "@/assets/hero/ctrl-cmd-close.svg";
import statusDot from "@/assets/hero/status-dot.svg";
import { jetbrainsMono } from "@/app/fonts";
import { windowStates } from "@/components/Window/Window";

export type TerminalProps = {
  /** Пошта для рядка `email:` і кнопки «Send message». */
  email: string;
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
 * Темне вікно cmd.exe з контактом: формат роботи, статус, пошта і кнопка «Send message».
 * Рядки команд набрані декоративним JetBrains Mono (не токен).
 * Стани як у Window: наведення — суцільна рамка `accent`, фокус усередині — пунктирна.
 */
export function Terminal({
  email,
  lookingFor = "full-time",
  status = "available",
  messageHref = `mailto:${email}`,
}: TerminalProps) {
  return (
    <div className={windowStates}>
      <div className="flex flex-col items-end gap-4 border border-line bg-ink p-2 pb-3 text-line drop-shadow-window">
        <div className="flex w-full flex-col gap-4">
          <div data-window-titlebar="" className="flex w-full items-center gap-2" aria-hidden="true">
            {/* Same height as the control buttons beside it (size-8). */}
            <p className="flex h-8 flex-1 items-center justify-center border border-line px-2 font-terminal text-heading">
              cmd.exe
            </p>
            <Image src={ctrlMin} alt="" unoptimized className="size-8" />
            <Image src={ctrlMax} alt="" unoptimized className="size-8" />
            <span className="flex size-8 items-center justify-center border border-line">
              <Image src={ctrlClose} alt="" unoptimized className="size-6" />
            </span>
          </div>
          <div className={`flex flex-col gap-2 pl-6 text-caption ${jetbrainsMono.className}`}>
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
                className="hover:underline max-xl:relative max-xl:after:absolute max-xl:after:inset-x-0 max-xl:after:-inset-y-4"
              >
                {email}
              </a>
            </p>
            <p>
              {"> "}
              <span className="animate-caret motion-reduce:animate-none">_</span>
            </p>
          </div>
        </div>
        <a
          href={messageHref}
          className={`pr-6 text-body whitespace-nowrap text-canvas hover:text-line max-xl:relative max-xl:after:absolute max-xl:after:inset-x-0 max-xl:after:-inset-y-3 ${jetbrainsMono.className}`}
        >
          [ Send message ]
        </a>
      </div>
    </div>
  );
}
