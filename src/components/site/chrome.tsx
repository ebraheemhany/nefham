import Image from "next/image";
import Link from "next/link";
import { OwnPageLink, SignInLink } from "@/components/account/account-links";
import { countries } from "@/data/curriculum";
import { navLinks, site, socialLinks, SOON } from "@/lib/site";
import { MobileMenu } from "./mobile-menu";
import { NightScene } from "./night-scene";
import { Search } from "./search";

function Logo({ className }: { className: string }) {
  return <Image src="/brand/nafham-logo-white.png" alt={site.name} width={290} height={148} unoptimized loading="eager" className={className} />;
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell flex items-center justify-between gap-4">
        <Link href="/" aria-label={`${site.name}، الصفحة الرئيسية`}>
          <Logo className="h-14 w-auto sm:h-16" />
        </Link>
        <nav aria-label="القائمة الرئيسية" className="hidden lg:block">
          <ul className="flex gap-9 font-medium">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="nav-link">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Search />
          <SignInLink className="nav-link sign-in" />
          <OwnPageLink className="button button-small button-white desk-link" />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

/** The links sit in the desk's drawers. `compact` drops the closing headline, for inner pages. */
export function SiteFooter({ compact }: { compact?: boolean }) {
  return (
    <NightScene compact={compact}>
      <div className="desk-body">
        <div className="shell">
          <nav aria-label="روابط الموقع" className="drawers">
            <section className="drawer drawer-wide">
              <h3 className="font-display">المناهج</h3>
              <ul>
                {countries.map((country) => (
                  <li key={country.id}>
                    {/* A plain link: the browser's own hash change tells the picker which country to open. */}
                    <a href={`/#curriculum-${country.id}`}>{country.id === "intl" ? "SAT وIGCSE" : `منهج ${country.label}`}</a>
                  </li>
                ))}
              </ul>
            </section>
            <section className="drawer drawer-wide">
              <h3 className="font-display">المنصة</h3>
              <ul>
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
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
              <h3 className="font-display">تابعنا</h3>
              <ul>
                {socialLinks.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="social">
                      <svg aria-hidden viewBox="0 0 24 24" fill="currentColor">
                        <path d={link.icon} fillRule="evenodd" />
                      </svg>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </nav>

          <div className="desk-foot">
            <Logo className="h-20 w-auto" />
            <p>{site.tagline}</p>
            <ul>
              <li>
                <Link href={SOON}>الخصوصية</Link>
              </li>
              <li>
                <Link href={SOON}>شروط الاستخدام</Link>
              </li>
              <li className="desk-copyright">© {site.name}</li>
            </ul>
          </div>
        </div>
      </div>
    </NightScene>
  );
}
