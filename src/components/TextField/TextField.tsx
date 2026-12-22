"use client";

import { useId, type ChangeEvent } from "react";
import { ErrorIcon } from "./ErrorIcon";

export type TextFieldProps = {
  /** Мітка над полем (обовʼязкова: її читає скрінрідер, клік по ній ставить курсор у поле). */
  label: string;
  /** Імʼя поля у формі (`name`), під ним значення приходить на сервер. */
  name: string;
  /**
   * `id` поля. На нього веде посилання зі зведення помилок (ErrorSummary).
   * @default значення `name`
   */
  id?: string;
  /**
   * Тип однорядкового поля: `email` відкриває на телефоні клавіатуру з @.
   * @default "text"
   */
  type?: "text" | "email";
  /** Багаторядкове поле (`<textarea>`) — для повідомлення. @default false */
  multiline?: boolean;
  /** Висота багаторядкового поля в рядках. @default 5 */
  rows?: number;
  /**
   * Підказка під полем: вимоги до формату наперед (напр. «Up to 1000 characters»).
   * Видно, поки в полі немає помилки (тоді її місце займає текст помилки над полем).
   * Не замінює мітку; плейсхолдера в полі немає.
   */
  hint?: string;
  /**
   * Текст помилки. Є текст — поле в стані «помилка»: рамка `danger`, іконка «!» і цей текст
   * над полем; поле повʼязане з ним через `aria-describedby` і має `aria-invalid`.
   * Такий самий текст має стояти у зведенні помилок.
   */
  error?: string;
  /** Необовʼязкове поле: до мітки додається «(optional)». @default false */
  optional?: boolean;
  /** Початкове значення (поле керує собою саме). */
  defaultValue?: string;
  /** Значення для керованого поля (разом з `onChange`). */
  value?: string;
  /** Нове значення при введенні. */
  onChange?: (value: string) => void;
  /** Підказка браузеру для автозаповнення: `name`, `email`. */
  autoComplete?: string;
  /** Недоступне поле: не редагується, заливка `canvas`, текст `ink-muted`, без фаски. @default false */
  disabled?: boolean;
};

const field =
  // the border darkens smoothly on hover (200 ms); the focus outline is there at once
  "w-full rounded-control border-2 bg-line px-3 py-2 font-sans text-body text-ink shadow-bevel-pressed " +
  "transition-colors duration-200 focus-visible:transition-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-accent " +
  "disabled:cursor-not-allowed disabled:bg-canvas disabled:text-ink-muted disabled:shadow-none";

const borders = {
  ok: "border-ink-muted enabled:hover:border-ink",
  error: "border-danger",
};

/**
 * Поле форми в стилі Windows 98: втиснуте (темна фаска зверху-зліва), мітка над полем,
 * підказка з вимогами під полем (видно, поки в полі немає помилки), помилка — рамкою `danger`,
 * піксельною іконкою «!» і текстом над полем.
 * Перевірку форма робить сама після натискання кнопки; поле лише показує результат.
 */
export function TextField({
  label,
  name,
  id,
  type = "text",
  multiline = false,
  rows = 5,
  hint,
  error,
  optional = false,
  defaultValue,
  value,
  onChange,
  autoComplete,
  disabled = false,
}: TextFieldProps) {
  const uid = useId();
  const fieldId = id ?? name;
  const hintId = `${uid}-hint`;
  const errorId = `${uid}-error`;
  // The hint shows (and is read out) only while the field has no error; the error replaces it.
  const showHint = !!hint && !error;
  const describedBy = [showHint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  const common = {
    id: fieldId,
    name,
    defaultValue,
    value,
    onChange: onChange
      ? (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value)
      : undefined,
    autoComplete,
    disabled,
    // aria-required, not `required`: the browser's own popups stay off, the form shows ours.
    "aria-required": !optional,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: `${field} ${error ? borders.error : borders.ok}`,
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={fieldId} className="font-sans text-body text-ink">
        {label}
        {optional && " (optional)"}
      </label>
      {error && (
        <p id={errorId} className="flex items-center gap-2 font-sans text-body text-danger">
          <ErrorIcon />
          <span>
            <span className="sr-only">Error: </span>
            {error}
          </span>
        </p>
      )}
      {multiline ? (
        <textarea rows={rows} {...common} className={`${common.className} resize-y`} />
      ) : (
        <input type={type} {...common} />
      )}
      {showHint && (
        <p id={hintId} className="font-mono text-caption text-ink">
          {hint}
        </p>
      )}
    </div>
  );
}
