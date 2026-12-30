"use client";

import Link from "next/link";
import { useState } from "react";
import { OwnPageLink, SignInLink } from "@/components/account/account-links";
import { navLinks } from "@/lib/site";

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden" onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <button type="button" className="menu-button" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "إغلاق القائمة" : "فتح القائمة"} onClick={() => setOpen(!open)}>
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <nav id="mobile-menu" aria-label="القائمة الرئيسية" hidden={!open} className="mobile-menu">
        <ul>
          <li>
            <OwnPageLink onClick={() => setOpen(false)} />
          </li>
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <SignInLink onClick={() => setOpen(false)} />
          </li>
        </ul>
      </nav>
    </div>
  );
}
