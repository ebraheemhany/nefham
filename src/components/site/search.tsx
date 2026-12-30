"use client";

import { Link, useT } from "@/i18n/client";
import { useRef, useState } from "react";
import { Render, type RenderName } from "@/components/home/render";
import { loadWords } from "@/i18n/load";
import { loadPublished } from "@/lib/published";
import { useStudy } from "@/lib/study";

type Engine = typeof import("@/lib/search");
const HOME = { country: "eg", grade: "6" } as const;

/** Looks for a lesson from any page. The index loads the first time it opens. */
export function Search() {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const home = useStudy().home ?? HOME;
  const [index, setIndex] = useState<ReturnType<Engine["buildIndex"]>>([]);
  const results = engine ? engine.search(index, query) : [];
  const typed = query.trim().length > 0;

  async function open() {
    dialog.current?.showModal();
    setFailed(false);
    try {
      const loaded = engine ?? (await import("@/lib/search"));
      // Without a connection the sample outlines are still worth searching.
      const words = await loadWords(t.lang, "titles");
      const [own, international] = await Promise.all([home.country, "intl"].map((country) => loadPublished(country, "all").catch(() => ({}))));
      setIndex(loaded.buildIndex(home, { ...international, ...own }, words));
      setEngine(loaded);
    } catch {
      setFailed(true);
    }
  }
  const close = () => dialog.current?.close();

  return (
    <>
      <button type="button" className="menu-button" aria-label={t("ابحث عن درس")} aria-haspopup="dialog" onClick={open}>
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
      </button>
      {/* A press on the backdrop lands on the dialog itself. */}
      <dialog
        ref={dialog}
        className="search"
        aria-label={t("البحث عن درس")}
        onClick={(event) => event.target === event.currentTarget && close()}
        onClose={() => setQuery("")}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            dialog.current?.querySelector<HTMLAnchorElement>(".search-results a")?.click();
          }}
        >
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
          <input
            type="search"
            autoFocus
            autoComplete="off"
            enterKeyHint="go"
            aria-label={t("اسم الدرس")}
            placeholder={t("مثل: الكسور، دورة الماء، الفاعل")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="button" aria-label={t("أغلق البحث")} onClick={close}>
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </form>
        <p role="status" className={typed && engine && results.length > 0 ? "sr-only" : "search-note"}>
          {failed
            ? t("لم نتمكن من تحميل البحث. أغلقه وافتحه مرة أخرى.")
            : !typed
              ? t("اكتب اسم الدرس أو المادة.")
              : !engine
                ? t("نبحث…")
                : results.length > 0
                  ? t("عدد النتائج {results}", { results: results.length })
                  : t("لا يوجد درس بهذا الاسم. جرّب كلمة واحدة من عنوانه.")}
        </p>
        {results.length > 0 && (
          <ul className="search-results">
            {results.map((item) => (
              <li key={item.href}>
                <Link prefetch={false} href={item.href} onClick={close}>
                  <Render name={item.art as RenderName} sizes="48px" />
                  <span>
                    <strong>
                      <bdi>{item.title}</bdi>
                    </strong>
                    <span>{t.rich("{subject}، {place}", { subject: <bdi>{item.subject}</bdi>, place: item.place })}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </dialog>
    </>
  );
}
