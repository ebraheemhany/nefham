"use client";

import { Link, useT } from "@/i18n/client";
import { Suspense, useState } from "react";
import { OwnPageLink, SignInLink } from "@/components/account/account-links";
import { navLinks } from "@/lib/site";
import { LanguageLinks } from "./language-pick";

export function MobileMenu() {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <div className="small-nav" onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <button
        type="button"
        className="menu-button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t("إغلاق القائمة") : t("فتح القائمة")}
        onClick={() => setOpen(!open)}
      >
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <nav id="mobile-menu" aria-label={t("القائمة الرئيسية")} hidden={!open} className="mobile-menu">
        <ul>
          <li>
            <OwnPageLink onClick={() => setOpen(false)} />
          </li>
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} onClick={() => setOpen(false)}>
                {t(link.label)}
              </Link>
            </li>
          ))}
          <li>
            <SignInLink onClick={() => setOpen(false)} />
          </li>
        </ul>
        <Suspense>
          <LanguageLinks className="menu-langs" />
        </Suspense>
      </nav>
    </div>
  );
}
