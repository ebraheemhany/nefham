import { createElement, Fragment, type ReactNode } from "react";
import type { Lang } from "./config";
import type { Key } from "./words";

/**
 * Every text is written in Arabic where it is used, and that Arabic is the key to its translations:
 * t("احجز حصة") gives "Book a lesson" on the English pages. The translations are in ./words.
 */
export type Words = Record<string, string>;
export type Params = Record<string, string | number>;
/** A noun with its number. Arabic needs four forms: one, two, 3 to 10, and the rest. */
export type Forms = { ar: [one: string, two: string, few: string, many: string]; en: [one: string, more: string]; fr: [one: string, more: string]; de: [one: string, more: string] };

export type T = {
  /** A text written in the code must have its translations, or the build stops. Texts from data are looked up as they come. */
  <S extends string>(text: S & (string extends S ? unknown : S extends Key ? unknown : never), params?: Params): string;
  /** The same with elements in the gaps. */
  rich: <S extends string>(text: S & (string extends S ? unknown : S extends Key ? unknown : never), parts: Record<string, ReactNode>) => ReactNode;
  count: (n: number, forms: Forms) => string;
  /** A copy of some data with the texts in it translated, the same copy every time. What has no translation stays as it is. */
  all: <V extends object>(data: V) => V;
  /** One text from data, such as a lesson the team named. */
  maybe: (text: string) => string;
  lang: Lang;
};

const GAP = /\{(\w+)\}/g;

export function createT(lang: Lang, words: Words | null): T {
  const find = (text: string) => {
    if (!words) return text;
    const found = words[text];
    if (found === undefined && process.env.NODE_ENV === "development" && /[\u0600-\u06ff]/.test(text)) console.error(`No ${lang} translation here for: ${text}`);
    return found ?? text;
  };
  const t = (text: string, params?: Params) => {
    const found = find(text);
    return params ? found.replace(GAP, (gap, name: string) => String(params[name] ?? gap)) : found;
  };
  const rich = (text: string, parts: Record<string, ReactNode>) => find(text).split(GAP).map((part, i) => createElement(Fragment, { key: i }, i % 2 ? parts[part] : part));
  const maybe = (text: string) => words?.[text] ?? text;
  const copy = (value: unknown): unknown => {
    if (typeof value === "string") return maybe(value);
    if (Array.isArray(value)) return value.map(copy);
    // Patterns and the like are not data.
    if (value && Object.getPrototypeOf(value) === Object.prototype) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, copy(item)]));
    return value;
  };
  const copies = new WeakMap<object, unknown>();
  const all = (data: object) => {
    if (!words) return data;
    if (!copies.has(data)) copies.set(data, copy(data));
    return copies.get(data);
  };
  return Object.assign(t, { rich, count: (n: number, forms: Forms) => countIn(lang, n, forms), all, maybe, lang }) as T;
}

/** درسان، 3 دروس، 16 درسًا / 1 lesson, 2 lessons. */
export function countIn(lang: Lang, n: number, forms: Forms) {
  if (lang === "ar") {
    const [one, two, few, many] = forms.ar;
    return n === 1 ? one : n === 2 ? two : `${n} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`;
  }
  const [one, more] = forms[lang];
  return `${n} ${n === 1 || (lang === "fr" && n === 0) ? one : more}`;
}

/** Arabic, for the control panel and wherever no language was chosen. */
export const arabic = createT("ar", null);
