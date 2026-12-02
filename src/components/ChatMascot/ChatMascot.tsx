import type { StaticImageData } from "next/image";
import asleep from "@/assets/chat/mascot-asleep.svg";
import asleepFill from "@/assets/chat/mascot-asleep-fill.svg";
import confused from "@/assets/chat/mascot-confused.svg";
import confusedFill from "@/assets/chat/mascot-confused-fill.svg";
import listening from "@/assets/chat/mascot-listening.svg";
import listeningFill from "@/assets/chat/mascot-listening-fill.svg";
import party from "@/assets/chat/mascot-party.svg";
import partyFill from "@/assets/chat/mascot-party-fill.svg";
import sleepZ from "@/assets/hero/bunny-z.svg";

/** Zs over the sleeping head, in parts of the mascot width; the second one starts half a cycle later. */
const SLEEP_Z = [
  { x: 0.04, y: 0.02, size: 0.16, delay: 0 },
  { x: 0.24, y: 0.14, size: 0.11, delay: 3 },
];

export type ChatMascotMood = "listening" | "confused" | "party" | "asleep";

/** Art frame of every mood (the same for all, so swapping moods doesn't jump). */
const ART_W = 260;
const ART_H = 240;

const moods: Record<ChatMascotMood, { line: StaticImageData; fill: StaticImageData }> = {
  listening: { line: listening, fill: listeningFill },
  confused: { line: confused, fill: confusedFill },
  party: { line: party, fill: partyFill },
  asleep: { line: asleep, fill: asleepFill },
};

export type ChatMascotProps = {
  /**
   * Настрій: `listening` — очі `><`, радіє гостю й слухає (привітання, людина пише),
   * `confused` — круглі очі, смятіння й нерозуміння (помилка),
   * `party` — свято в ковпаку з дуделкою (заявку надіслано), `asleep` — спить у нічному ковпаку
   * (довго нічого не відбувається).
   * @default "listening"
   */
  mood?: ChatMascotMood;
  /** Ширина на екрані, px. Висота пропорційна. @default 64 */
  width?: number;
};

/** One layer of the mascot: an SVG shape used as a mask, painted with a token colour. */
function Layer({ src, className }: { src: StaticImageData; className: string }) {
  return (
    <span
      className={`absolute inset-0 ${className}`}
      style={{ maskImage: `url("${src.src}")`, maskSize: "100% 100%", maskRepeat: "no-repeat" }}
    />
  );
}

/**
 * Зверушка чату `chat.exe` — піксельний персонаж Аліси в чотирьох настроях. Малюнок лише
 * контурний: контур фарбується токеном `ink`, усе, що він обводить, — `line`.
 * Декоративна: що сталося, каже текст повідомлення, тож для скрінрідера її немає.
 */
export function ChatMascot({ mood = "listening", width = 64 }: ChatMascotProps) {
  const art = moods[mood];
  return (
    <span
      aria-hidden="true"
      className="relative block shrink-0"
      style={{ width, height: (width * ART_H) / ART_W }}
    >
      <Layer src={art.fill} className="bg-line" />
      <Layer src={art.line} className="bg-ink" />
      {/* Asleep: two pixel Zs float up over the head. Only the Zs move, not the critter. */}
      {mood === "asleep" &&
        SLEEP_Z.map((z) => (
          <span
            key={z.delay}
            className="absolute animate-z-doze bg-ink motion-reduce:animate-none"
            style={{
              left: z.x * width,
              top: z.y * width,
              width: z.size * width,
              height: z.size * width * 1.25,
              animationDelay: `${z.delay}s`,
              maskImage: `url("${sleepZ.src}")`,
              maskSize: "100% 100%",
              maskRepeat: "no-repeat",
            }}
          />
        ))}
    </span>
  );
}
