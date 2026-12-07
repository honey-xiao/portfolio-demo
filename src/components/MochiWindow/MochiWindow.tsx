import type { ReactNode } from "react";
import { ChatMascot, type ChatMascotMood } from "@/components/ChatMascot/ChatMascot";
import { SpeechBubble } from "@/components/SpeechBubble/SpeechBubble";
import { Window } from "@/components/Window/Window";

export type MochiWindowProps = {
  /** Назва файлу в смузі заголовка (`my_story.exe`, `tools.exe`). */
  title: string;
  /** Шлях під заголовком, як адреса в провіднику Windows (`hello > my story`). */
  path?: string;
  /** Вміст файлу: текст, списки, картинки. Лежить на світлому «аркуші» `line`. */
  children: ReactNode;
  /** Що каже Моті про цей файл — коротка репліка в хмаринці. */
  mochi: ReactNode;
  /**
   * Настрій Моті (як у ChatMascot): `listening` — радіє й слухає, `confused` — збентежена,
   * `party` — свято, `asleep` — спить.
   * @default "listening"
   */
  mood?: ChatMascotMood;
  /**
   * Найбільша висота аркуша, px: довший текст прокручується всередині вікна. Без неї аркуш
   * росте за вмістом.
   */
  maxHeight?: number;
  /** Хрестик стає кнопкою «Закрити». */
  onClose?: () => void;
  /** «_» стає кнопкою «Згорнути» (у панель задач). */
  onMinimize?: () => void;
  /** Лише хрестик (вікна на телефоні й планшеті). @default false */
  closeOnly?: boolean;
  /** Рівень заголовка. @default "h2" */
  titleAs?: "h2" | "p";
};

/**
 * Вікно-файл сторінки «Про мене»: Window, під заголовком шлях, усередині — окреме поле
 * помічника, де сидить Моті й коментує файл (як собачка-помічник у пошуку старої Windows),
 * і аркуш з текстом. Розкладка — за шириною самого вікна: від 448px Моті ліворуч стовпчиком,
 * вужче (телефон) — рядком над аркушем.
 */
export function MochiWindow({
  title,
  path,
  children,
  mochi,
  mood = "listening",
  maxHeight,
  onClose,
  onMinimize,
  closeOnly = false,
  titleAs = "h2",
}: MochiWindowProps) {
  return (
    <Window
      title={title}
      titleAs={titleAs}
      onClose={onClose}
      onMinimize={onMinimize}
      closeOnly={closeOnly}
    >
      {path && <p className="font-mono text-caption text-ink">{path}</p>}
      <div className="@container">
        <div className="flex flex-col gap-3 @md:flex-row">
          {/* ---------- the helper pane: Mochi comments on the file ---------- */}
          <aside
            aria-label="Mochi says"
            className="flex items-center gap-3 bg-canvas p-3 shadow-bevel-pressed @md:w-1/3 @md:flex-col @md:justify-end"
          >
            <span className="order-2 @md:order-1">
              <span className="@md:hidden">
                <SpeechBubble layout="chat" tailSide="left">
                  {mochi}
                </SpeechBubble>
              </span>
              <span className="hidden @md:block">
                <SpeechBubble layout="chat" tailSide="bottom">
                  {mochi}
                </SpeechBubble>
              </span>
            </span>
            <span className="order-1 @md:order-2">
              <ChatMascot mood={mood} width={72} />
            </span>
          </aside>

          {/* ---------- the file: a sunken light sheet, scrolls inside when long ---------- */}
          <div
            className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto bg-line p-4 font-sans text-body text-ink shadow-bevel-pressed"
            style={{ maxHeight }}
            // A scrolling area must be reachable from the keyboard.
            tabIndex={maxHeight ? 0 : undefined}
          >
            {children}
          </div>
        </div>
      </div>
    </Window>
  );
}
