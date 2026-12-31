import { dirOf, langs } from "@/i18n/config";
import { getLang, getT, Words } from "@/i18n/server";
import type { Metadata, Viewport } from "next";
import { Alexandria, Aref_Ruqaa, Caveat, IBM_Plex_Sans_Arabic } from "next/font/google";
import { StudySync } from "@/components/account/account-links";
import { SiteHeader } from "@/components/site/chrome";
import { isTrial, siteUrl } from "@/lib/server/address";
import { site } from "@/lib/site";
import "@/app/globals.css";

const plex = IBM_Plex_Sans_Arabic({
  variable: "--font-plex",
  weight: ["400", "500", "700"],
  subsets: ["arabic", "latin"],
});

const alexandria = Alexandria({
  variable: "--font-alexandria",
  subsets: ["arabic", "latin"],
});

/** The teacher's handwriting on the tutoring board and in the notebook: one hand for Arabic letters, one for Latin. */
const ruqaa = Aref_Ruqaa({
  variable: "--font-ruqaa",
  weight: "700",
  subsets: ["arabic"],
  preload: false,
});

const caveat = Caveat({
  variable: "--font-caveat",
  weight: "700",
  subsets: ["latin"],
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const name = t(site.name);
  return {
    // Addresses in the page's head are written in full from this one.
    metadataBase: siteUrl,
    title: { default: t("نفهم | كل درس في منهجك بشرح تفهمه"), template: `%s | ${name}` },
    description: t(site.description),
    // The picture shown when a link is shared, in WhatsApp for example.
    openGraph: { siteName: name, images: [{ url: "/brand/share.jpg", width: 1200, height: 630, alt: name }] },
    ...(isTrial && { robots: { index: false, follow: false } }),
  };
}

/** Pages in all four languages are built ahead of time. */
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export const viewport: Viewport = {
  themeColor: "#0a58b8",
  colorScheme: "light",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLang();
  return (
    <html lang={lang} dir={dirOf(lang)} data-scroll-behavior="smooth" className={`${plex.variable} ${alexandria.variable} ${ruqaa.variable} ${caveat.variable} antialiased`}>
      <body>
        <Words of={["common", "site"]}>
          <SiteHeader />
          {children}
          <StudySync />
        </Words>
      </body>
    </html>
  );
}
