"use client";

import { useSyncExternalStore } from "react";

/* ---------- Listening: the device's own voices ---------- */
const matches = (voice: SpeechSynthesisVoice, lang: string) => voice.lang.replace("_", "-").toLowerCase().startsWith(lang.slice(0, 2).toLowerCase());
let version = 0;
function onVoices(listener: () => void) {
  if (!("speechSynthesis" in window)) return () => {};
  const changed = () => {
    version++;
    listener();
  };
  window.speechSynthesis.addEventListener("voiceschanged", changed);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", changed);
}
/** Whether this device can read a language aloud. The list of voices often arrives a moment after the page. */
export function useVoice(lang: string) {
  useSyncExternalStore(onVoices, () => version, () => 0);
  return useSyncExternalStore(onVoices, () => "speechSynthesis" in window && window.speechSynthesis.getVoices().some((voice) => matches(voice, lang)), () => false);
}

export function speak(text: string, lang: string, slow = false) {
  if (!("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  const voices = synth.getVoices().filter((voice) => matches(voice, lang));
  const words = new SpeechSynthesisUtterance(text);
  words.lang = lang;
  // A voice of the exact country first, and one that needs no connection before one that does.
  words.voice = voices.find((voice) => voice.lang.replace("_", "-") === lang && voice.localService) ?? voices.find((voice) => voice.localService) ?? voices[0] ?? null;
  words.rate = slow ? 0.6 : 0.9;
  synth.cancel();
  synth.speak(words);
}

/* ---------- Speaking: the browser's recognition, where it has one ---------- */
type Heard = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type Recognition = { lang: string; maxAlternatives: number; onresult: (event: Heard) => void; onerror: (event: { error: string }) => void; onend: () => void; start: () => void; abort: () => void };
type Maker = new () => Recognition;
const maker = () => (window as unknown as { SpeechRecognition?: Maker; webkitSpeechRecognition?: Maker }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: Maker }).webkitSpeechRecognition;
const never = () => () => {};
export const useCanListen = () => useSyncExternalStore(never, () => Boolean(maker()), () => false);

export type Attempt = { ok: true; heard: string[] } | { ok: false; why: "blocked" | "silent" | "failed" };
/** Listens once. The promise settles when the student stops talking. */
export function listen(lang: string): { done: Promise<Attempt>; stop: () => void } {
  const Make = maker();
  if (!Make) return { done: Promise.resolve({ ok: false, why: "failed" }), stop: () => {} };
  const recognition = new Make();
  recognition.lang = lang;
  recognition.maxAlternatives = 4;
  const done = new Promise<Attempt>((resolve) => {
    recognition.onresult = (event) => resolve({ ok: true, heard: Array.from(event.results[0], (option) => option.transcript) });
    recognition.onerror = ({ error }) => resolve({ ok: false, why: error === "not-allowed" || error === "service-not-allowed" ? "blocked" : error === "no-speech" || error === "aborted" ? "silent" : "failed" });
    recognition.onend = () => resolve({ ok: false, why: "silent" });
  });
  try {
    recognition.start();
  } catch {
    return { done: Promise.resolve({ ok: false, why: "failed" }), stop: () => {} };
  }
  return { done, stop: () => recognition.abort() };
}

const wordsOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9' ]+/g, " ")
    .split(/[\s']+/)
    .filter(Boolean);

/** Which words of the phrase were heard, taking the best of the browser's guesses. */
export function compare(phrase: string, heard: string[]) {
  const wanted = wordsOf(phrase);
  let best: boolean[] = wanted.map(() => false);
  for (const guess of heard) {
    const left = wordsOf(guess);
    const hits = wanted.map((word) => {
      const at = left.indexOf(word);
      if (at >= 0) left.splice(at, 1);
      return at >= 0;
    });
    if (hits.filter(Boolean).length > best.filter(Boolean).length) best = hits;
  }
  return { words: wanted.map((word, i) => ({ word, heard: best[i] })), share: wanted.length ? best.filter(Boolean).length / wanted.length : 0 };
}
