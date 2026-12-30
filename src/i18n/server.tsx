import { notFound } from "next/navigation";
import { lang as rootLang } from "next/root-params";
import { cache, type ReactNode } from "react";
import { WordsProvider } from "./client";
import { inLang, isLang, langs, type Lang } from "./config";
import { createT, type T } from "./t";
import { parts, wordsOf, type Part } from "./words";

export async function getLang(): Promise<Lang> {
  const lang = await rootLang();
  if (!isLang(lang)) notFound();
  return lang;
}

const everything = cache((lang: Lang) => createT(lang, wordsOf(lang, Object.keys(parts) as Part[])));
/** For any language: messages that leave the site, such as mail. */
export const tFor = everything;
/** For Server Components and generateMetadata. */
export const getT = async (): Promise<T> => everything(await getLang());

/** Sends the texts of these parts to the Client Components inside. */
export async function Words({ of, children }: { of: Part[]; children: ReactNode }) {
  const lang = await getLang();
  return (
    <WordsProvider lang={lang} words={wordsOf(lang, of)}>
      {children}
    </WordsProvider>
  );
}

/** Tells search engines about a page's four languages. */
export function inAllLanguages(lang: Lang, path: string) {
  return { canonical: inLang(lang, path), languages: { ...Object.fromEntries(langs.map((item) => [item, inLang(item, path)])), "x-default": path } };
}
