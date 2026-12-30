import type { Metadata, Viewport } from "next";
import { Alexandria, Aref_Ruqaa, IBM_Plex_Sans_Arabic } from "next/font/google";
import { StudySync } from "@/components/account/account-links";
import { SiteHeader } from "@/components/site/chrome";
import { site } from "@/lib/site";
import "./globals.css";

const plex = IBM_Plex_Sans_Arabic({
  variable: "--font-plex",
  weight: ["400", "500", "700"],
  subsets: ["arabic", "latin"],
});

const alexandria = Alexandria({
  variable: "--font-alexandria",
  subsets: ["arabic", "latin"],
});

/** The teacher's handwriting on the tutoring board. */
const ruqaa = Aref_Ruqaa({
  variable: "--font-ruqaa",
  weight: "700",
  subsets: ["arabic"],
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} | كل درس في منهجك بشرح تفهمه`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

export const viewport: Viewport = {
  themeColor: "#0a58b8",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-scroll-behavior="smooth"
      className={`${plex.variable} ${alexandria.variable} ${ruqaa.variable} antialiased`}
    >
      <body>
        <SiteHeader />
        {children}
        <StudySync />
      </body>
    </html>
  );
}
