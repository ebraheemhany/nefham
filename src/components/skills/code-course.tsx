"use client";

import { Link, useT } from "@/i18n/client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { Render } from "@/components/home/render";
import { levels } from "@/data/skills/levels";
import type { Forms } from "@/i18n/t";
import { CodeError, linesOf, makeWorld, missing, read, run, type Moment, type Said } from "@/lib/skills/robot";
import { DESK, SKILLS } from "@/lib/site";
import { createStore, useInBrowser } from "@/lib/store";
import { finishLesson, useFinished } from "@/lib/study";
import { Board } from "./board";

/** What the student has written in each level, kept so that they can come back to it. */
const drafts = createStore<Record<string, string>>("nfham:code", {}, (saved) =>
  Object.fromEntries(
    Object.entries((saved ?? {}) as Record<string, unknown>).filter(
      (entry): entry is [string, string] => /^\d+$/.test(entry[0]) && typeof entry[1] === "string" && entry[1].length < 5000,
    ),
  ),
);
const stepOf = (level: number) => `${SKILLS.programming}/${level + 1}`;
const SPEEDS = { slow: 620, fast: 240 };
type State = { kind: "ready" } | { kind: "running"; line: number } | { kind: "stopped"; line: number; said: Said; before?: boolean } | { kind: "won"; lines: number };

export function CodeCourse() {
  // Which level to open depends on what this browser remembers.
  return useInBrowser() ? <Course /> : <div className="code-room code-wait" />;
}

function Course() {
  const t = useT();
  const isFinished = useFinished();
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      levels.findIndex((_, i) => !isFinished(stepOf(i))),
    ),
  );
  const [moved, setMoved] = useState(false);
  const open = (level: number) => {
    setIndex(level);
    setMoved(true);
  };
  const solved = levels.filter((_, i) => isFinished(stepOf(i))).length;

  return (
    <>
      <nav aria-label={t("مراحل الكورس")} className="levels">
        <ol>
          {t.all(levels).map((level, i) => (
            <li key={level.title}>
              <button
                type="button"
                aria-current={i === index ? "step" : undefined}
                aria-label={t("المرحلة {i}: {title}{value}", { i: i + 1, title: level.title, value: isFinished(stepOf(i)) ? t("، حللتها") : "" })}
                data-done={isFinished(stepOf(i))}
                onClick={() => open(i)}
              >
                <span className="font-display">{i + 1}</span>
              </button>
            </li>
          ))}
        </ol>
        <p>{solved === levels.length ? t("حللت كل المراحل") : t("{solved} من {levels}", { solved, levels: levels.length })}</p>
      </nav>
      <Level key={index} index={index} focus={moved} onNext={() => open(index + 1)} allSolved={solved === levels.length} />
    </>
  );
}

function Level({ index, focus, onNext, allSolved }: { index: number; focus: boolean; onNext: () => void; allSolved: boolean }) {
  const t = useT();
  const level = t.all(levels)[index];
  const worlds = level.maps.map(makeWorld);
  const saved = drafts.useValue()[index];
  const code = saved ?? level.start;
  const [map, setMap] = useState(0);
  const [at, setAt] = useState<Pick<Moment, "robot" | "taken">>({ robot: worlds[0].start, taken: [] });
  const [state, setState] = useState<State>({ kind: "ready" });
  const [fast, setFast] = useState(false);
  const [hint, setHint] = useState(false);
  const editor = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  /** Raised to stop a run that is still going. */
  const turn = useRef(0);
  const pace = useRef(SPEEDS.slow);
  useEffect(() => {
    pace.current = fast ? SPEEDS.fast : SPEEDS.slow;
  }, [fast]);
  useEffect(() => () => void turn.current++, []);
  useEffect(() => {
    if (focus) heading.current?.focus({ preventScroll: true });
  }, [focus]);

  const write = (source: string) => {
    drafts.write((all) => ({ ...all, [index]: source }));
    if (state.kind !== "ready") reset();
  };
  function reset(to = 0) {
    turn.current++;
    setMap(to);
    setAt({ robot: worlds[to].start, taken: [] });
    setState({ kind: "ready" });
  }

  async function start() {
    const mine = ++turn.current;
    const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
    let program;
    try {
      program = read(code);
    } catch (error) {
      if (!(error instanceof CodeError)) throw error;
      setAt({ robot: worlds[map].start, taken: [] });
      return setState({ kind: "stopped", line: error.line, said: error.said });
    }
    for (let w = 0; w < worlds.length; w++) {
      const world = worlds[w];
      let last: Pick<Moment, "robot" | "taken"> = { robot: world.start, taken: [] };
      setMap(w);
      setAt(last);
      setState({ kind: "running", line: 0 });
      await pause(pace.current);
      if (turn.current !== mine) return;
      try {
        for (const moment of run(program, world)) {
          last = moment;
          setState({ kind: "running", line: moment.line });
          setAt(moment);
          // Questions pass quickly; what the robot does deserves to be seen.
          await pause(moment.did === "look" ? pace.current * 0.45 : pace.current);
          if (turn.current !== mine) return;
        }
      } catch (error) {
        if (!(error instanceof CodeError)) throw error;
        return setState({ kind: "stopped", line: error.line, said: error.said });
      }
      const wrong = missing(world, last);
      if (wrong) return setState({ kind: "stopped", line: 0, said: wrong, before: w > 0 });
      await pause(pace.current);
      if (turn.current !== mine) return;
    }
    setState({ kind: "won", lines: linesOf(code) });
    finishLesson(stepOf(index));
  }

  /** Types over a part of the program the way a person would: at once, and Ctrl+Z takes it back. */
  function type(field: HTMLTextAreaElement, from: number, to: number, text: string) {
    field.focus();
    field.setSelectionRange(from, to);
    if (from === to && !text) return;
    if (document.execCommand(text ? "insertText" : "delete", false, text)) return;
    flushSync(() => write(code.slice(0, from) + text + code.slice(to)));
    field.setSelectionRange(from + text.length, from + text.length);
  }
  /** Puts a word on a line of its own, lined up with where the cursor is. */
  function insert(word: string) {
    const field = editor.current;
    if (!field) return;
    const from = field.selectionStart;
    const lineStart = code.lastIndexOf("\n", from - 1) + 1;
    const lineEnd = code.indexOf("\n", from) < 0 ? code.length : code.indexOf("\n", from);
    const line = code.slice(lineStart, lineEnd);
    const indent = line.match(/^ */)![0] + (line.trimEnd().endsWith(":") ? "    " : "");
    const empty = !line.trim();
    if (empty) type(field, lineEnd, lineEnd, word);
    else type(field, lineEnd, lineEnd, `\n${indent}${word}`);
  }
  /** Moves the cursor's line one step in or out. */
  function shift(by: 1 | -1) {
    const field = editor.current;
    if (!field) return;
    const from = field.selectionStart;
    const lineStart = code.lastIndexOf("\n", from - 1) + 1;
    const spaces = code.slice(lineStart).match(/^ */)![0].length;
    const change = by > 0 ? 4 : -Math.min(4, spaces);
    type(field, lineStart, lineStart - Math.min(0, change), " ".repeat(Math.max(0, change)));
    const cursor = Math.max(lineStart, from + change);
    field.setSelectionRange(cursor, cursor);
  }
  function onKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void start();
    } else if (event.key === "Enter" && !event.shiftKey) {
      // The next line starts where this one did, and one step further in after a colon.
      event.preventDefault();
      const { selectionStart: from, selectionEnd: to } = event.currentTarget;
      const line = code.slice(code.lastIndexOf("\n", from - 1) + 1, from);
      type(event.currentTarget, from, to, `\n${line.match(/^ */)![0]}${line.trimEnd().endsWith(":") ? "    " : ""}`);
    }
  }

  const running = state.kind === "running";
  const rows = Math.max(7, code.split("\n").length + 1);
  const best = linesOf(level.answer);
  const last = index === levels.length - 1;

  return (
    <div className="code-room">
      <section className="code-lesson" aria-labelledby="level-title">
        <h2 id="level-title" ref={heading} tabIndex={-1} className="font-display">
          {level.title}
        </h2>
        {level.lesson.map((line) => (
          <p key={line}>
            <Mixed text={line} />
          </p>
        ))}
        {level.example && (
          <pre dir="ltr" className="code-example">
            <code>{level.example}</code>
          </pre>
        )}
      </section>
      <div className="code-stage sky">
        <Board
          world={worlds[map]}
          at={at}
          mood={state.kind === "won" ? "won" : state.kind === "stopped" ? "stuck" : "still"}
          label={`${worlds[map].cells.flat().some((cell) => cell.star) ? t("خريطة فيها الروبوت والعلم ونجوم.") : t("خريطة فيها الروبوت والعلم.")} ${level.task}`}
        />
        {worlds.length > 1 && (
          <div role="group" aria-label={t("الخرائط")} className="map-picks">
            {worlds.map((_, i) => (
              <button key={i} type="button" aria-pressed={i === map} disabled={running} onClick={() => reset(i)}>
                {t("الخريطة {i}", { i: i + 1 })}
              </button>
            ))}
          </div>
        )}
      </div>
      <section className="code-desk" aria-label={t("برنامجك")}>
        <p className="code-task">
          <strong>{t("المهمة:")}</strong> {level.task}
        </p>
        <div className="code-editor" dir="ltr">
          <div aria-hidden className="code-lines">
            {Array.from({ length: rows }, (_, i) => (
              <span key={i} data-now={(state.kind === "running" || state.kind === "stopped") && state.line === i + 1 ? state.kind : undefined}>
                {i + 1}
              </span>
            ))}
          </div>
          <textarea
            ref={editor}
            aria-label={t("اكتب البرنامج")}
            aria-describedby="code-said"
            rows={rows}
            value={code}
            readOnly={running}
            wrap="off"
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            maxLength={4000}
            onChange={(event) => write(event.target.value)}
            onKeyDown={onKey}
          />
        </div>
        <div className="code-words" role="group" aria-label={t("أضف إلى البرنامج")}>
          {level.words.map((word) => (
            <button key={word} type="button" dir="ltr" disabled={running} onClick={() => insert(word)}>
              {word}
            </button>
          ))}
          {level.words.some((word) => word.endsWith(":")) && (
            <>
              <button type="button" disabled={running} aria-label={t("أزح السطر إلى الداخل")} onClick={() => shift(1)}>
                <Shift />
              </button>
              <button type="button" disabled={running} aria-label={t("أعد السطر إلى الخارج")} onClick={() => shift(-1)}>
                <Shift back />
              </button>
            </>
          )}
        </div>
        <div id="code-said" role="status" className="code-said" data-kind={state.kind}>
          {state.kind === "stopped" && (
            <p>
              {state.line > 0 && <strong>{t("السطر {line}:", { line: state.line })}</strong>}{" "}
              {state.before && `${t("نجح برنامجك في الخريطة السابقة، لا في هذه.")} `}
              <Mixed text={t(state.said.text, state.said.params)} />
            </p>
          )}
          {state.kind === "won" && (
            <>
              <strong className="font-display">{last && allSolved ? t("أنهيت الكورس كله") : t("نجح برنامجك")}</strong>
              <p>
                {state.lines <= best
                  ? t("كتبته في {lines}، ولا نعرف حلًا أقصر.", { lines: t.count(state.lines, lineForms) })
                  : t("كتبته في {lines}. هناك حل في {shorter}، هل تجده؟", { lines: t.count(state.lines, lineForms), shorter: t.count(best, lineForms) })}
                {last && ` ${t("كل ما كتبته هنا من for وwhile وif وdef هو نفسه في لغة بايثون.")}`}
              </p>
            </>
          )}
          {state.kind === "ready" && hint && <p>{level.hint}</p>}
        </div>
        <div className="code-go">
          {state.kind === "won" && !last ? (
            <button
              type="button"
              className="button button-sun"
              onClick={() => {
                onNext();
                window.scrollTo({ top: 0 });
              }}
            >
              {t("المرحلة التالية")}
            </button>
          ) : state.kind === "won" ? (
            <Link href={DESK} className="button button-sun">
              {t("افتح مكتبي")}
            </Link>
          ) : running ? (
            <button type="button" className="button button-quiet" onClick={() => reset(map)}>
              {t("أوقفه")}
            </button>
          ) : (
            <button type="button" className="button button-blue" onClick={start}>
              {t("شغّل البرنامج")}
            </button>
          )}
          {state.kind !== "running" && state.kind !== "ready" && (
            <button type="button" className="button button-quiet" onClick={() => reset(map)}>
              {t("أعد الروبوت")}
            </button>
          )}
          <label className="code-fast">
            <input type="checkbox" checked={fast} onChange={(event) => setFast(event.target.checked)} />
            {t("أسرع")}
          </label>
          {state.kind !== "won" && (
            <button type="button" className="text-link" aria-pressed={hint} onClick={() => (state.kind === "ready" ? setHint(!hint) : (reset(map), setHint(true)))}>
              {hint && state.kind === "ready" ? t("أخفِ التلميح") : t("أعطني تلميحًا")}
            </button>
          )}
          {code !== level.start && !running && (
            <button type="button" className="text-link" onClick={() => write(level.start)}>
              {t("ابدأ من جديد")}
            </button>
          )}
        </div>
      </section>
      {last && state.kind === "won" && <Render name="medal" sizes="220px" className="code-medal" />}
    </div>
  );
}

const Shift = ({ back }: { back?: boolean }) => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={back ? "M20 12H8M12 7l-5 5 5 5M4 5v14" : "M4 12h12M12 7l5 5-5 5M20 5v14"} />
  </svg>
);

const lineForms: Forms = { ar: ["سطر واحد", "سطرين", "أسطر", "سطرًا"], en: ["line", "lines"], fr: ["ligne", "lignes"], de: ["Zeile", "Zeilen"] };

/** Arabic text with code in it: each piece of code reads left to right on its own. */
function Mixed({ text }: { text: string }) {
  return text.split(/((?:for i in range\(\d\)|while not at_goal\(\)|def \w+\(\)|\b[a-z_]+\(\)|\b(?:for|while|if|elif|else|def|not|range)\b):?)/).map((part, i) =>
    i % 2 ? (
      <code key={i} dir="ltr">
        {part}
      </code>
    ) : (
      part
    ),
  );
}
