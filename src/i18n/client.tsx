"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, use, useMemo, type ComponentProps, type ReactNode } from "react";
import { bare, inLang, type Lang } from "./config";
import { arabic, createT, type T, type Words } from "./t";

const Language = createContext<{ words: Words | null; t: T }>({ words: null, t: arabic });

/** Gives the components inside it their texts, on top of those already given further out. */
export function WordsProvider({ lang, words, children }: { lang: Lang; words: Words | null; children: ReactNode }) {
  const outer = use(Language).words;
  const value = useMemo(() => {
    const all = words && { ...outer, ...words };
    return { words: all, t: createT(lang, all) };
  }, [lang, words, outer]);
  return <Language value={value}>{children}</Language>;
}

export const useT = () => use(Language).t;

/** next/link, staying in the visitor's language. Give it the address without the language. */
export function Link({ href, ...props }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink href={inLang(useT().lang, href)} {...props} />;
}
/** router.push, staying in the visitor's language. */
export function useGo() {
  const router = useRouter();
  const { lang } = useT();
  return (path: string) => router.push(inLang(lang, path));
}
/** The page's address without its language. The same on the server and in the browser. */
export const usePath = () => bare(usePathname());
