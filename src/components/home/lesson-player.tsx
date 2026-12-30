"use client";

import { useT } from "@/i18n/client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { LessonContent } from "@/data/lesson-content";

const rates = [1, 1.5, 0.75];

const clock = (seconds: number) => `0:${String(Math.floor(seconds)).padStart(2, "0")}`;
const lastBefore = <T extends { at: number }>(items: T[], time: number) => items.findLastIndex((item) => time >= item.at - 0.01);

export function LessonPlayer({ lesson, onFinish }: { lesson: LessonContent; onFinish: () => void }) {
  const t = useT();
  const { chapters, captions } = lesson;
  const { duration } = lesson.video;
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [rate, setRate] = useState(1);
  const [full, setFull] = useState(false);

  // timeupdate fires only four times a second, so follow the video on every frame.
  useEffect(() => {
    if (!playing) return;
    let id = requestAnimationFrame(function follow() {
      if (video.current) setTime(Math.min(duration, video.current.currentTime));
      id = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(id);
  }, [playing, duration]);

  useEffect(() => {
    const update = () => setFull(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  function play() {
    setStarted(true);
    // A rejected play() only means the visitor paused before the file loaded.
    video.current?.play().catch(() => setPlaying(false));
  }

  function toggle() {
    if (playing) video.current?.pause();
    else play();
  }

  function seek(to: number) {
    const el = video.current;
    if (!el) return;
    setTime(to);
    setEnded(false);
    setStarted(true);
    const move = () => {
      el.currentTime = to;
    };
    if (el.readyState > 0) return move();
    el.addEventListener("loadedmetadata", move, { once: true });
    if (el.networkState !== el.NETWORK_LOADING) {
      el.preload = "auto";
      el.load();
    }
  }

  function changeRate() {
    const next = rates[(rates.indexOf(rate) + 1) % rates.length];
    setRate(next);
    if (video.current) {
      video.current.defaultPlaybackRate = next;
      video.current.playbackRate = next;
    }
  }

  function toggleFull() {
    if (document.fullscreenElement) return void document.exitFullscreen();
    if (frame.current?.requestFullscreen) return void frame.current.requestFullscreen();
    // iPhones can only show the video element itself in full screen.
    (video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null)?.webkitEnterFullscreen?.();
  }

  const chapter = lastBefore(chapters, time);

  return (
    <div className="lesson-video">
      <div ref={frame} className="player">
        <div className="player-screen">
          <video
            ref={video}
            src={lesson.video.src}
            poster={lesson.video.poster}
            width={1280}
            height={720}
            preload="none"
            muted
            playsInline
            aria-label={lesson.video.label}
            onClick={toggle}
            onPlay={() => {
              setPlaying(true);
              setEnded(false);
            }}
            onPause={() => setPlaying(false)}
            onSeeked={(event) => setTime(event.currentTarget.currentTime)}
            onEnded={() => {
              setPlaying(false);
              setTime(duration);
              setEnded(true);
              onFinish();
            }}
          />
          {!started && (
            <button type="button" className="player-start" onClick={play}>
              <span>
                <svg aria-hidden viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5.2v13.6a1 1 0 001.5.86l11.3-6.8a1 1 0 000-1.72L9.5 4.34A1 1 0 008 5.2z" />
                </svg>
              </span>
              <span className="sr-only">{t("شغّل الشرح، مدته {duration} ثانية", { duration })}</span>
            </button>
          )}
        </div>
        {ended ? (
          <div className="player-end">
            <button type="button" className="button button-small button-glass" onClick={play}>
              {t("أعد الشرح")}
            </button>
            <a href="#practice" className="button button-small button-sun" onClick={() => full && document.exitFullscreen()}>
              {t("حلّ التمارين")}
            </a>
          </div>
        ) : (
          <p className="player-caption">{captions[lastBefore(captions, time)].text}</p>
        )}
        <div className="player-bar" dir="ltr">
          <button type="button" className="player-toggle" onClick={toggle} aria-label={playing ? t("إيقاف مؤقت") : ended ? t("إعادة الشرح") : t("تشغيل")}>
            <svg aria-hidden viewBox="0 0 24 24" fill="currentColor">
              {playing ? (
                <path d="M7 4h3a1 1 0 011 1v14a1 1 0 01-1 1H7a1 1 0 01-1-1V5a1 1 0 011-1zm7 0h3a1 1 0 011 1v14a1 1 0 01-1 1h-3a1 1 0 01-1-1V5a1 1 0 011-1z" />
              ) : (
                <path d="M8 5.2v13.6a1 1 0 001.5.86l11.3-6.8a1 1 0 000-1.72L9.5 4.34A1 1 0 008 5.2z" />
              )}
            </svg>
          </button>
          <span className="player-time">
            {clock(time)} <span>/ {clock(duration)}</span>
          </span>
          <div className="timeline">
            <div aria-hidden className="timeline-track">
              {chapters.map((item, i) => {
                const end = chapters[i + 1]?.at ?? duration;
                const done = Math.min(1, Math.max(0, (time - item.at) / (end - item.at)));
                return <span key={item.at} style={{ flexGrow: end - item.at, "--done": done } as CSSProperties} />;
              })}
            </div>
            <input
              type="range"
              min={0}
              max={duration}
              step={0.1}
              value={time}
              aria-label={t("موضع الشرح")}
              aria-valuetext={t("الثانية {floor} من {duration}: {title}", { floor: Math.floor(time), duration, title: chapters[chapter].title })}
              onChange={(event) => seek(Number(event.target.value))}
            />
          </div>
          <button type="button" className="player-rate" onClick={changeRate} aria-label={t("سرعة العرض {rate}، اضغط لتغييرها", { rate })}>
            {rate}×
          </button>
          <button type="button" onClick={toggleFull} aria-label={full ? t("الخروج من ملء الشاشة") : t("ملء الشاشة")}>
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              {full ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
            </svg>
          </button>
        </div>
      </div>
      <ol className="chapters" aria-label={t("أجزاء الشرح")}>
        {chapters.map((item, i) => (
          <li key={item.at}>
            <button
              type="button"
              aria-current={i === chapter ? "step" : undefined}
              onClick={() => {
                seek(item.at);
                play();
              }}
            >
              <span className="chapter-title">{item.title}</span>
              <span dir="ltr" className="chapter-time">
                {clock(item.at)}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
