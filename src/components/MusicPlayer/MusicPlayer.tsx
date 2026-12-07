"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/Button/Button";
import { Window } from "@/components/Window/Window";

export type Track = {
  /** Виконавець (`DPR IAN`). */
  artist: string;
  /** Назва пісні (`Nerves`). */
  title: string;
  /** Адреса аудіофайлу (напр. з `public/music/`). Без неї кнопки недоступні з поясненням. */
  src?: string;
  /** Обкладинка; без неї — світла заглушка. */
  cover?: StaticImageData;
};

export type MusicPlayerProps = {
  /** Пісні по черзі; «назад» і «вперед» перемикають їх (з однією піснею — недоступні). */
  tracks: Track[];
  /** Назва файлу в смузі заголовка. @default "music.mp3" */
  title?: string;
  /** Хрестик стає кнопкою «Закрити». */
  onClose?: () => void;
  /** «_» стає кнопкою «Згорнути». */
  onMinimize?: () => void;
  /** Лише хрестик (вікна на телефоні й планшеті). @default false */
  closeOnly?: boolean;
  /** Рівень заголовка. @default "p" */
  titleAs?: "h2" | "p";
};

/*
 * Alisa's control icons from the Figma mock-up: outlined pixel symbols on a 2px grid, as
 * [x, y, width, height] in cells. Drawn in the text colour of the button (`currentColor`).
 */
const CELL = 2;
type Icon = { w: number; h: number; cells: [number, number, number, number][] };
const ICONS: Record<"prev" | "play" | "pause" | "stop" | "next", Icon> = {
  prev: {
    w: 9,
    h: 7,
    cells: [
      [0, 0, 1, 7],
      [8, 0, 1, 7],
      [1, 0, 1, 1],
      [1, 6, 1, 1],
      [2, 0, 1, 3],
      [2, 4, 1, 3],
      [3, 1, 1, 1],
      [3, 5, 1, 1],
      [4, 0, 1, 1],
      [4, 6, 1, 1],
      [5, 0, 1, 3],
      [5, 4, 1, 3],
      [6, 1, 1, 1],
      [6, 5, 1, 1],
      [7, 0, 1, 1],
      [7, 6, 1, 1],
    ],
  },
  play: {
    w: 7,
    h: 7,
    cells: [
      [0, 0, 1, 7],
      [1, 0, 1, 1],
      [1, 6, 1, 1],
      [2, 1, 2, 1],
      [2, 5, 2, 1],
      [4, 2, 2, 1],
      [4, 4, 2, 1],
      [6, 3, 1, 1],
    ],
  },
  pause: {
    w: 7,
    h: 7,
    cells: [
      [0, 0, 1, 7],
      [1, 0, 1, 1],
      [1, 6, 1, 1],
      [2, 0, 1, 7],
      [4, 0, 1, 7],
      [5, 0, 1, 1],
      [5, 6, 1, 1],
      [6, 0, 1, 7],
    ],
  },
  stop: {
    w: 7,
    h: 7,
    cells: [
      [0, 0, 7, 1],
      [0, 6, 7, 1],
      [0, 1, 1, 5],
      [6, 1, 1, 5],
    ],
  },
  next: {
    w: 9,
    h: 7,
    cells: [
      [0, 0, 1, 7],
      [8, 0, 1, 7],
      [1, 0, 1, 1],
      [1, 6, 1, 1],
      [2, 1, 1, 1],
      [2, 5, 1, 1],
      [3, 0, 1, 3],
      [3, 4, 1, 3],
      [4, 0, 1, 1],
      [4, 6, 1, 1],
      [5, 1, 1, 1],
      [5, 5, 1, 1],
      [6, 0, 1, 3],
      [6, 4, 1, 3],
      [7, 0, 1, 1],
      [7, 6, 1, 1],
    ],
  },
};

function PixelIcon({ name }: { name: keyof typeof ICONS }) {
  const { w, h, cells } = ICONS[name];
  return (
    <svg
      aria-hidden="true"
      width={w * CELL}
      height={h * CELL}
      viewBox={`0 0 ${w * CELL} ${h * CELL}`}
      fill="currentColor"
      shapeRendering="crispEdges"
    >
      {cells.map(([x, y, cw, ch]) => (
        <rect
          key={`${x}-${y}`}
          x={x * CELL}
          y={y * CELL}
          width={cw * CELL}
          height={ch * CELL}
        />
      ))}
    </svg>
  );
}

/** 125 → "2:05". */
const clock = (s: number) => {
  const t = Number.isFinite(s) ? Math.floor(s) : 0;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

/**
 * Музичний плеєр у вікні ретро-ОС (`music.mp3`): обкладинка, виконавець і пісня, піксельна
 * смуга прогресу з повзунком і п'ять кнопок — назад, грати, пауза, стоп, вперед. Грає звичайний
 * `<audio>`; сам нічого не вмикає — лише після натискання «грати».
 */
export function MusicPlayer({
  tracks,
  title = "music.mp3",
  onClose,
  onMinimize,
  closeOnly = false,
  titleAs = "p",
}: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  /** Play right after a track change, if music was already on. */
  const resume = useRef(false);

  const track = tracks[index] ?? tracks[0];
  const hasAudio = Boolean(track?.src);
  const many = tracks.length > 1;
  const noAudio = "The song is coming soon.";

  // A new track: start it if the player was playing.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !resume.current) return;
    resume.current = false;
    void audio.play();
  }, [index]);

  const play = () => void audioRef.current?.play();
  const pause = () => audioRef.current?.pause();
  const stop = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  };
  const go = (step: number) => {
    resume.current = playing;
    setTime(0);
    setIndex((i) => (i + step + tracks.length) % tracks.length);
  };
  /** «Back»: a few seconds in — to the start of the song; at the start — the previous song. */
  const prev = () => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) audio.currentTime = 0;
    else go(-1);
  };
  const seek = (e: ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Number(e.target.value);
    setTime(audio.currentTime);
  };

  const progress = duration ? (time / duration) * 100 : 0;

  return (
    <Window
      title={title}
      titleAs={titleAs}
      onClose={onClose}
      onMinimize={onMinimize}
      closeOnly={closeOnly}
    >
      {hasAudio && (
        <audio
          ref={audioRef}
          src={track.src}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onEnded={() => (many ? go(1) : setPlaying(false))}
        />
      )}

      <div className="flex items-center gap-4">
        {/* ---------- cover ---------- */}
        <div className="aspect-portrait w-1/3 shrink-0 overflow-hidden bg-line shadow-bevel-pressed">
          {track?.cover ? (
            <Image
              src={track.cover}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            <span className="flex size-full items-center justify-center font-mono text-caption text-ink">
              [ cover ]
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {/* ---------- what's playing ---------- */}
          <p
            className="text-center font-mono text-caption text-ink"
            aria-live="polite"
          >
            <span className="block truncate">{track?.artist}</span>
            <span className="block truncate">{track?.title}</span>
          </p>

          <div className="flex flex-col">
            {/* ---------- progress: a native slider, drawn as Alisa's pixel line and knob ---------- */}
            <div className="relative h-6">
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={1}
                value={time}
                onChange={seek}
                disabled={!hasAudio}
                aria-label="Song position"
                aria-valuetext={`${clock(time)} of ${clock(duration)}`}
                className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              />
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-ink"
              />
              {/* The knob from the mock-up: a light square in a pixel frame with cut corners. */}
              <svg
                aria-hidden="true"
                width={14}
                height={14}
                viewBox="0 0 14 14"
                shapeRendering="crispEdges"
                className="absolute top-1/2 -translate-1/2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-dashed peer-focus-visible:outline-accent"
                style={{ left: `${progress}%` }}
              >
                <rect
                  x={2}
                  y={2}
                  width={10}
                  height={10}
                  className="fill-canvas"
                />
                <path
                  d="M2 0h10v2H2zM2 12h10v2H2zM0 2h2v10H0zM12 2h2v10h-2z"
                  className="fill-ink"
                />
              </svg>
            </div>

            {/* ---------- controls: Alisa's pixel icons, no button face ---------- */}
            <div
              className="flex justify-center"
              role="group"
              aria-label="Player controls"
            >
              <Button
                variant="icon"
                onClick={prev}
                disabled={!hasAudio || !many}
                disabledReason={hasAudio ? "There is only one song." : noAudio}
              >
                <PixelIcon name="prev" />
                <span className="sr-only">Previous song</span>
              </Button>
              <Button
                variant="icon"
                onClick={play}
                pressed={hasAudio ? playing : undefined}
                disabled={!hasAudio}
                disabledReason={noAudio}
              >
                <PixelIcon name="play" />
                <span className="sr-only">Play</span>
              </Button>
              <Button
                variant="icon"
                onClick={pause}
                disabled={!hasAudio}
                disabledReason={noAudio}
              >
                <PixelIcon name="pause" />
                <span className="sr-only">Pause</span>
              </Button>
              <Button
                variant="icon"
                onClick={stop}
                disabled={!hasAudio}
                disabledReason={noAudio}
              >
                <PixelIcon name="stop" />
                <span className="sr-only">Stop</span>
              </Button>
              <Button
                variant="icon"
                onClick={() => go(1)}
                disabled={!hasAudio || !many}
                disabledReason={hasAudio ? "There is only one song." : noAudio}
              >
                <PixelIcon name="next" />
                <span className="sr-only">Next song</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Window>
  );
}
