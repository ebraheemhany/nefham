/** The site's languages. Arabic is the first, and its addresses carry no prefix: /learn/eg/6/math, /en/learn/eg/6/math. */
export const langs = ["ar", "en", "fr", "de"] as const;
export type Lang = (typeof langs)[number];
export const isLang = (value: unknown): value is Lang => langs.includes(value as Lang);

/** Each by its own name, as its readers would look for it. */
export const langNames: Record<Lang, string> = { ar: "العربية", en: "English", fr: "Français", de: "Deutsch" };
export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");
/** For dates. Digits are Latin everywhere, as in the lessons. */
export const localeOf: Record<Lang, string> = { ar: "ar-EG-u-nu-latn", en: "en-GB", fr: "fr-FR", de: "de-DE" };
/** Remembers the choice, so that the home page opens in it next time. next.config.ts reads it. */
export const LANG_COOKIE = "nfham-lang";

/** An address of ours in a language. Other sites, mail links and plain hashes stay as they are. */
export const inLang = (lang: Lang, path: string) => (lang === "ar" || !path.startsWith("/") || path.startsWith("//") ? path : `/${lang}${path === "/" ? "" : path.replace(/^\/(?=[#?])/, "")}`);
/** The address without its language. The server sees /ar for Arabic pages, and the browser does not. */
export const bare = (path: string) => path.replace(/^\/(?:ar|en|fr|de)(?=\/|$)/, "") || "/";
