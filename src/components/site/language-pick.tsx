"use client";

import Image from "next/image";
import { usePath, useT } from "@/i18n/client";
import { inLang, LANG_COOKIE, langNames, langs, type Lang } from "@/i18n/config";
import { Picklist } from "./picklist";

/** Remembered for a year, so that the home page opens in it next time. */
const remember = (lang: Lang) => void (document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`);
const Bubble = ({ lang, sizes }: { lang: Lang; sizes: string }) => (
  <Image src={`/langs/${lang}.webp`} alt="" width={320} height={320} sizes={sizes} loading="eager" draggable={false} />
);

/** This same page in another language. The page loads anew, because everything on it changes. */
export function LanguagePick() {
  const t = useT();
  const path = usePath();
  return (
    <div className="lang-pick">
      <Picklist
        quiet
        tone="glass"
        look="places"
        label={t("لغة الموقع")}
        value={t.lang}
        art={<Bubble lang={t.lang} sizes="40px" />}
        groups={[{ id: "all", options: langs.map((lang) => ({ value: lang, label: langNames[lang], art: <Bubble lang={lang} sizes="96px" /> })) }]}
        onChange={(lang) => {
          remember(lang);
          window.location.assign(inLang(lang, path) + window.location.search + window.location.hash);
        }}
      />
    </div>
  );
}

/** The same choice as links, for the menu and the foot of the page, and for search engines. */
export function LanguageLinks({ className }: { className: string }) {
  const t = useT();
  const path = usePath();
  return (
    <ul aria-label={t("لغة الموقع")} className={className}>
      {langs.map((lang) => (
        <li key={lang}>
          <a
            href={inLang(lang, path)}
            hrefLang={lang}
            lang={lang}
            aria-current={lang === t.lang ? "true" : undefined}
            onClick={(event) => {
              remember(lang);
              event.currentTarget.href = inLang(lang, path) + window.location.search + window.location.hash;
            }}
          >
            <Bubble lang={lang} sizes="48px" />
            {langNames[lang]}
          </a>
        </li>
      ))}
    </ul>
  );
}
