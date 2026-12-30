"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type ToggleEvent } from "react";
import { flushSync } from "react-dom";

export type PickOption<T extends string> = {
  value: T;
  /** The full name: what is read out, and what the button shows once it is chosen. */
  label: string;
  /** What the option shows, when that is not its name: a grade's number, or a dialling code beside it. */
  face?: ReactNode;
  art?: ReactNode;
};
export type PickGroup<T extends string> = { id: string; title?: string; art?: ReactNode; options: PickOption<T>[] };

type Props<T extends string> = {
  label: string;
  /** Keeps the label for screen readers only. */
  quiet?: boolean;
  value: T;
  groups: PickGroup<T>[];
  onChange: (value: T) => void;
  /** places: pictures in a grid. tiles: numbers in rows. rows: lines of text. */
  look: "places" | "tiles" | "rows";
  /** glass: on the sky. paper: in a form. */
  tone?: "glass" | "paper";
  /** What stands before the chosen name on the button. */
  art?: ReactNode;
};

type Place = CSSProperties & Record<`--${string}`, string>;
const GAP = 10;
const EDGE = 12;

/**
 * A list to choose one thing from, in place of the browser's own.
 * It opens in the top layer under its button, or as a sheet from the bottom of a phone.
 * Works like a native select: arrows, Home, End, typing the first letters, Enter and Escape.
 */
export function Picklist<T extends string>({ label, quiet, value, groups, onChange, look, tone = "paper", art }: Props<T>) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<Place | null>(null);
  const chosen = groups.flatMap((group) => group.options).find((option) => option.value === value);

  const options = () => [...(panel.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
  const focus = (option: HTMLElement | undefined) => {
    option?.focus({ preventScroll: true });
    option?.scrollIntoView({ block: "nearest" });
  };

  /** Below the button when there is room, otherwise on whichever side has more. */
  function settle() {
    const from = button.current?.getBoundingClientRect();
    const sheet = panel.current;
    if (!from || !sheet) return;
    const below = window.innerHeight - from.bottom - GAP - EDGE;
    const above = from.top - GAP - EDGE;
    const up = sheet.scrollHeight > below && above > below;
    // Lines up with the side of the button where reading starts, and slides back when that would leave the screen.
    const screen = document.documentElement.clientWidth;
    const rtl = getComputedStyle(sheet).direction === "rtl";
    const start = Math.max(EDGE, Math.min(rtl ? screen - from.right : from.left, screen - sheet.offsetWidth - EDGE));
    setPlace({
      "--room": `${Math.max(180, up ? above : below)}px`,
      "--from": up ? "100%" : "0%",
      [rtl ? "right" : "left"]: start,
      ...(up ? { top: "auto", bottom: window.innerHeight - from.top + GAP } : { top: from.bottom + GAP, bottom: "auto" }),
      minWidth: from.width,
    });
  }

  const stop = useRef(() => {});
  function toggled(event: ToggleEvent) {
    const opened = event.newState === "open";
    setOpen(opened);
    stop.current();
    if (!opened) return setPlace(null);
    // In place at once: an option cannot take focus while its list is still hidden.
    flushSync(settle);
    window.addEventListener("scroll", settle, { passive: true, capture: true });
    window.addEventListener("resize", settle);
    stop.current = () => {
      window.removeEventListener("scroll", settle, { capture: true });
      window.removeEventListener("resize", settle);
    };
    const all = options();
    focus(all.find((option) => option.getAttribute("aria-selected") === "true") ?? all[0]);
  }

  function choose(option: HTMLElement) {
    panel.current?.hidePopover();
    button.current?.focus({ preventScroll: true });
    if (option.dataset.value !== value) onChange(option.dataset.value as T);
  }

  /** The nearest option in that direction, whether the options stand in a line or in a grid. */
  function towards(from: HTMLElement, key: string) {
    const a = from.getBoundingClientRect();
    const across = key === "ArrowLeft" || key === "ArrowRight";
    const sign = key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1;
    const middle = (box: DOMRect) => [box.left + box.width / 2, box.top + box.height / 2];
    const [ax, ay] = middle(a);
    let best: { option: HTMLElement; far: number } | undefined;
    for (const option of options()) {
      const [bx, by] = middle(option.getBoundingClientRect());
      const along = (across ? bx - ax : by - ay) * sign;
      const aside = Math.abs(across ? by - ay : bx - ax);
      if (option === from || along < 4 || (across && aside > a.height / 2)) continue;
      const far = along + aside * 2;
      if (!best || far < best.far) best = { option, far };
    }
    return best?.option;
  }

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const current = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (!current) return;
    const all = options();
    const { key } = event;
    if (key.startsWith("Arrow")) {
      event.preventDefault();
      const next = towards(current, key);
      // At the end of a row, left and right go on to the next one.
      const forward = getComputedStyle(current).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
      const step = key === forward ? 1 : key === "ArrowLeft" || key === "ArrowRight" ? -1 : 0;
      focus(next ?? (step ? all[all.indexOf(current) + step] : undefined));
    } else if (key === "Home" || key === "End") {
      event.preventDefault();
      focus(key === "Home" ? all[0] : all[all.length - 1]);
    } else if (key === "Enter" || (key === " " && !typed.current.text)) {
      event.preventDefault();
      choose(current);
    } else if (key === "Tab") {
      panel.current?.hidePopover();
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const now = Date.now();
      const text = ((now - typed.current.at < 700 ? typed.current.text : "") + key).toLowerCase();
      typed.current = { text, at: now };
      window.setTimeout(() => {
        if (Date.now() - typed.current.at >= 700) typed.current.text = "";
      }, 750);
      const start = all.indexOf(current) + (text.length === 1 ? 1 : 0);
      const matches = (option: HTMLElement) =>
        [option.getAttribute("aria-label"), option.textContent].some((name) => {
          const plain = name?.trim().toLowerCase();
          return plain?.replace(/^ال/, "").startsWith(text.replace(/^ال/, "")) || plain?.startsWith(text);
        });
      focus([...all.slice(start), ...all.slice(0, start)].find(matches));
    }
  }

  return (
    <div className="pick" data-tone={tone}>
      <span id={`${id}-label`} className={quiet ? "sr-only" : "pick-label"}>
        {label}
      </span>
      <button
        ref={button}
        type="button"
        className="pick-button"
        popoverTarget={`${id}-panel`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        data-value={value}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          panel.current?.showPopover();
        }}
      >
        {art && (
          <span aria-hidden className="pick-art">
            {art}
          </span>
        )}
        <span id={`${id}-value`} className="pick-value">
          {chosen?.label}
        </span>
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <div
        ref={panel}
        id={`${id}-panel`}
        popover="auto"
        className="pick-panel"
        data-look={look}
        data-placed={place !== null}
        style={place ?? undefined}
        onToggle={toggled}
      >
        <p aria-hidden className="pick-title font-display">
          {label}
        </p>
        <div role="listbox" aria-labelledby={`${id}-label`} className="pick-list" onKeyDown={onKey}>
          {groups.map((group) => (
            <div key={group.id} role={group.title ? "group" : "presentation"} aria-labelledby={group.title ? `${id}-${group.id}` : undefined} className="pick-group">
              {group.title && (
                <p id={`${id}-${group.id}`} className="pick-group-title">
                  {group.art}
                  <bdi>{group.title}</bdi>
                </p>
              )}
              <div role="presentation" className="pick-options">
                {group.options.map((option) => (
                  <div
                    key={option.value}
                    role="option"
                    tabIndex={-1}
                    aria-selected={option.value === value}
                    aria-label={option.face ? option.label : undefined}
                    data-value={option.value}
                    className="pick-option"
                    onClick={(event) => choose(event.currentTarget)}
                  >
                    {option.art}
                    <span>{option.face ?? <bdi>{option.label}</bdi>}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
