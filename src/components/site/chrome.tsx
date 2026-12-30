import { getT } from "@/i18n/server";
import Image from "next/image";
import { Suspense } from "react";
import { inLang } from "@/i18n/config";
import { Link } from "@/i18n/client";
import { OwnPageLink, SignInLink } from "@/components/account/account-links";
import { countries } from "@/data/curriculum";
import { navLinks, site, socialLinks, SOON } from "@/lib/site";
import { LanguageLinks, LanguagePick } from "./language-pick";
import { MobileMenu } from "./mobile-menu";
import { NightScene } from "./night-scene";
import { Search } from "./search";

function Logo({ className, alt }: { className: string; alt: string }) {
  return <Image src="/brand/nafham-logo-white.png" alt={alt} width={290} height={148} unoptimized loading="eager" className={className} />;
}

export async function SiteHeader() {
  const t = await getT();
  return (
    <header className="site-header">
      <div className="shell flex items-center justify-between gap-4">
        <Link href="/" aria-label={t("نفهم، الصفحة الرئيسية")}>
          <Logo alt={t(site.name)} className="h-14 w-auto object-contain sm:h-16" />
        </Link>
        <nav aria-label={t("القائمة الرئيسية")} className="main-nav">
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="nav-link">
                  {t(link.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Search />
          <Suspense>
            <LanguagePick />
          </Suspense>
          <SignInLink className="nav-link sign-in" />
          <OwnPageLink className="button button-small button-white desk-link" />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

/** The links sit in the desk's drawers. `compact` drops the closing headline, for inner pages. */
export async function SiteFooter({ compact }: { compact?: boolean }) {
  const t = await getT();
  return (
    <NightScene compact={compact}>
      <div className="desk-body">
        <div className="shell">
          <nav aria-label={t("روابط الموقع")} className="drawers">
            <section className="drawer drawer-wide">
              <h3 className="font-display">{t("المناهج")}</h3>
              <ul>
                {t.all(countries).map((country) => (
                  <li key={country.id}>
                    {/* A plain link: the browser's own hash change tells the picker which country to open. */}
                    <a href={inLang(t.lang, `/#curriculum-${country.id}`)}>{country.id === "intl" ? t("SAT وIGCSE") : t("منهج {label}", { label: country.label })}</a>
                  </li>
                ))}
              </ul>
            </section>
            <section className="drawer drawer-wide">
              <h3 className="font-display">{t("المنصة")}</h3>
              <ul>
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{t(link.label)}</Link>
                  </li>
                ))}
                <li>
                  <OwnPageLink />
                </li>
                <li>
                  <SignInLink />
                </li>
              </ul>
            </section>
            <section className="drawer drawer-social">
              <h3 className="font-display">{t("تابعنا")}</h3>
              <ul>
                {socialLinks.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="social">
                      <svg aria-hidden viewBox="0 0 24 24" fill="currentColor">
                        <path d={link.icon} fillRule="evenodd" />
                      </svg>
                      {t(link.label)}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </nav>
          <div className="desk-foot">
            <Logo alt={t(site.name)} className="h-20 w-auto" />
            <p>{t(site.tagline)}</p>
            <ul>
              <li>
                <Link href={SOON}>{t("الخصوصية")}</Link>
              </li>
              <li>
                <Link href={SOON}>{t("شروط الاستخدام")}</Link>
              </li>
              <li className="desk-copyright">© {t(site.name)}</li>
            </ul>
            <Suspense>
              <LanguageLinks className="desk-langs" />
            </Suspense>
          </div>
        </div>
      </div>
    </NightScene>
  );
}
