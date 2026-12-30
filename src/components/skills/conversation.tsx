"use client";

import Image from "next/image";
import { Link, useT } from "@/i18n/client";
import { useEffect, useRef, useState } from "react";
import { Climb } from "@/components/quiz/climb";
import { QuizResult } from "@/components/quiz/quiz-result";
import { QuizRun, type Asked, type Finished } from "@/components/quiz/quiz-run";
import { languages, phrases, situations, type LanguageId, type Phrase, type SituationId } from "@/data/skills/phrases";
import type { Question } from "@/data/questions";
import type { T } from "@/i18n/t";
import { compare, listen, speak, useCanListen, useVoice } from "@/lib/skills/speech";
import { SKILLS } from "@/lib/site";
import { recordRun } from "@/lib/study";

const Speaker = () => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9.2a4 4 0 010 5.6M18 6.8a7.4 7.4 0 010 10.4" />
  </svg>
);
const Microphone = () => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3.5a3 3 0 00-3 3v5a3 3 0 006 0v-5a3 3 0 00-3-3zM5.5 11.5a6.5 6.5 0 0013 0M12 18v3" />
  </svg>
);
const mixed = <T,>(list: T[]) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/** Half of the questions go by ear, where the device has a voice, and half from the student's own language. */
function makeQuiz(list: Phrase[], language: { id: LanguageId; voice: string }, aloud: boolean, t: T): Question[] {
  const options = (right: string, all: string[]) => {
    const picked = mixed([right, ...mixed(all.filter((item) => item !== right)).slice(0, 3)]);
    return { options: picked, answer: picked.indexOf(right) };
  };
  return mixed(list).map((phrase, i) =>
    i % 2 === 0
      ? {
          prompt: aloud ? t("ماذا سمعت؟") : t("ما معنى {text}", { text: `\u2066${phrase.text}\u2069` }),
          lang: t.lang,
          ...options(
            t(phrase.ar),
            list.map((item) => t(item.ar)),
          ),
          why: `\u2066${phrase.text}\u2069`,
          ...(aloud ? { say: { text: phrase.text, lang: language.voice } } : {}),
        }
      : {
          prompt: t("كيف تقول: {meaning}", { meaning: t(phrase.ar) }),
          lang: t.lang,
          ...options(
            phrase.text,
            list.map((item) => item.text),
          ),
          why: `\u2066${phrase.text}\u2069`,
          ...(aloud ? { after: { text: phrase.text, lang: language.voice } } : {}),
        },
  );
}

export function Conversation({ language: id, situation: place }: { language: LanguageId; situation: SituationId }) {
  const t = useT();
  const language = t.all(languages).find((item) => item.id === id)!;
  const at = situations.findIndex((item) => item.id === place);
  const situation = t.all(situations)[at];
  const next = t.all(situations)[at + 1];
  const list = phrases[id][place];
  const href = `${SKILLS.languages}/${id}-${place}`;
  const voice = useVoice(language.voice);
  const canListen = useCanListen();
  const [hidden, setHidden] = useState(false);
  const [asked, setAsked] = useState<Asked[]>([]);
  const [result, setResult] = useState<Finished | null>(null);
  const [rise, setRise] = useState(0);
  const [round, setRound] = useState(0);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function begin() {
    setAsked(makeQuiz(list, language, voice, t).map((question) => ({ lesson: href, title: `${situation.name} (${language.name})`, question })));
    setResult(null);
    setRise(0);
    setRound(round + 1);
    window.scrollTo({ top: 0 });
  }
  function finish(finished: Finished) {
    const answers = asked.map((item, i) => ({ ...item, right: finished.choices[i] === item.question.answer }));
    recordRun({ subject: languages.find((item) => item.id === id)!.name, path: SKILLS.languages, mode: "train", seconds: finished.seconds, answers });
    setRise(answers.filter((answer) => answer.right).length / answers.length);
    setResult(finished);
  }

  if (asked.length > 0) {
    return (
      <Climb subject="english" rise={rise}>
        <div className="climb-copy">
          <button type="button" className="back-link" onClick={() => setAsked([])}>
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5l7 7-7 7" />
            </svg>
            {t("ارجع إلى الجمل")}
          </button>
          <h1 className="font-display">{situation.name}</h1>
        </div>
        {result ? (
          <QuizResult asked={asked} result={result} mode="train">
            {next && (
              <Link href={`${SKILLS.languages}/${id}-${next.id}`} className="button button-blue">
                {t("التالي: {name}", { name: next.name })}
              </Link>
            )}
            <button type="button" className="button button-quiet" onClick={begin}>
              {t("أعد الاختبار")}
            </button>
          </QuizResult>
        ) : (
          <QuizRun key={round} asked={asked} mode="train" onRise={setRise} onFinish={finish} />
        )}
      </Climb>
    );
  }

  return (
    <main className="skill-page">
      <section className="skill-top talk-top sky">
        <div className="shell">
          <div>
            <Link href={SKILLS.languages} className="back-link">
              <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 5l7 7-7 7" />
              </svg>
              {t("كل المواقف")}
            </Link>
            <h1 className="font-display">{situation.name}</h1>
            <p>{`${t("{count} جمل ب{language}.", { count: list.length, language: language.name })} ${voice ? t("اسمع كل جملة، وانطقها، ثم اختبر نفسك.") : t("اقرأ كل جملة ومعناها، ثم اختبر نفسك.")}`}</p>
          </div>
          <Image src={`/skills/${place}.webp`} alt="" width={480} height={480} sizes="(min-width: 64rem) 380px, 45vw" preload draggable={false} className="talk-art" />
        </div>
      </section>
      <div className="shell skill-body">
        <section className="talks-panel" aria-label={t("الجمل")}>
          <div className="talk-tools">
            <label className="code-fast">
              <input type="checkbox" checked={hidden} onChange={(event) => setHidden(event.target.checked)} />
              {t("أخفِ المعنى لأتذكّره")}
            </label>
            {!voice && <p>{t("جهازك لا يقرأ {name} بصوت. جرّب جهازًا آخر لتسمع الجمل.", { name: language.name })}</p>}
          </div>
          <ol className="talk-lines">
            {list.map((phrase) => (
              <Line key={phrase.text} phrase={phrase} lang={language.voice} voice={voice} canListen={canListen} hidden={hidden} />
            ))}
          </ol>
          {canListen && <p className="talk-privacy">{t("حين تضغط «انطق»، يرسل متصفحك صوتك إلى خدمته ليحوّله إلى كلام مكتوب. نحن لا نحفظه ولا نسمعه.")}</p>}
          <button type="button" className="button button-blue talk-start" onClick={begin}>
            {t("اختبر نفسك")}
          </button>
        </section>
      </div>
    </main>
  );
}

type Tried =
  | { kind: "idle" }
  | { kind: "listening" }
  | { kind: "heard"; words: { word: string; heard: boolean }[]; share: number; said: string }
  | { kind: "problem"; text: string };

function Line({ phrase, lang, voice, canListen, hidden }: { phrase: Phrase; lang: string; voice: boolean; canListen: boolean; hidden: boolean }) {
  const t = useT();
  const [tried, setTried] = useState<Tried>({ kind: "idle" });
  const [shown, setShown] = useState(false);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);

  async function say() {
    if (tried.kind === "listening") return stop.current();
    window.speechSynthesis?.cancel();
    setTried({ kind: "listening" });
    const turn = listen(lang);
    stop.current = turn.stop;
    const answer = await turn.done;
    if (answer.ok) setTried({ kind: "heard", ...compare(phrase.text, answer.heard), said: answer.heard[0] ?? "" });
    else
      setTried({
        kind: "problem",
        text:
          answer.why === "blocked"
            ? t("المتصفح لا يسمح باستعمال الميكروفون. اسمح به من شريط العنوان.")
            : answer.why === "silent"
              ? t("لم نسمع شيئًا. اضغط «انطق» وتكلّم بعدها مباشرة.")
              : t("لم تعمل خدمة الصوت في المتصفح. تحقّق من الاتصال وحاول مرة أخرى."),
      });
  }

  return (
    <li>
      {voice && (
        <button type="button" className="talk-hear" aria-label={t("اسمع: {text}", { text: phrase.text })} onClick={() => speak(phrase.text, lang)}>
          <Speaker />
        </button>
      )}
      <div>
        <p lang={lang.slice(0, 2)} dir="ltr" className="talk-text">
          {phrase.text}
        </p>
        {hidden && !shown ? (
          <button type="button" className="text-link" onClick={() => setShown(true)}>
            {t("أظهر المعنى")}
          </button>
        ) : (
          <p className="talk-meaning">{t(phrase.ar)}</p>
        )}
        <div role="status" className="talk-said">
          {tried.kind === "heard" && (
            <>
              <p dir="ltr" lang={lang.slice(0, 2)}>
                {tried.words.map((item, i) => (
                  <span key={i} data-heard={item.heard}>
                    {item.word}{" "}
                  </span>
                ))}
              </p>
              <p>
                {tried.share === 1 ? (
                  t("سمعنا الجملة كاملة.")
                ) : tried.share >= 0.6 ? (
                  t("قريب جدًا. أعد الكلمات الملوّنة بالأحمر.")
                ) : (
                  <>{t.rich("سمعنا: «{said}». اسمع الجملة ببطء ثم أعد المحاولة.", { said: <bdi lang={lang.slice(0, 2)}>{tried.said}</bdi> })}</>
                )}
              </p>
            </>
          )}
          {tried.kind === "problem" && <p>{tried.text}</p>}
        </div>
      </div>
      <div className="talk-do">
        {voice && (
          <button type="button" className="button button-small button-quiet" onClick={() => speak(phrase.text, lang, true)}>
            {t("ببطء")}
            <span className="sr-only">: {phrase.text}</span>
          </button>
        )}
        {canListen && (
          <button type="button" className="button button-small button-quiet talk-mic" data-on={tried.kind === "listening"} onClick={say}>
            <Microphone />
            {tried.kind === "listening" ? t("نسمعك…") : t("انطق")}
            <span className="sr-only">: {phrase.text}</span>
          </button>
        )}
      </div>
    </li>
  );
}
