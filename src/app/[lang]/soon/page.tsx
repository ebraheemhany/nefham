import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { Link } from "@/i18n/client";
import { Render } from "@/components/home/render";
import { SiteFooter } from "@/components/site/chrome";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("قريبًا"),
    robots: { index: false },
  };
}

export default async function Soon() {
  const t = await getT();
  return (
    <>
      <main className="soon sky">
        <div className="shell">
          <Render name="pencil" sizes="260px" eager className="mx-auto w-56" />
          <h1 className="section-title font-display mx-auto">{t("نجهّز هذه الصفحة")}</h1>
          <p className="section-lead mx-auto">{t("لم تكتمل بعد. يمكنك الآن اختيار صفّك وتجربة درس من الصفحة الرئيسية.")}</p>
          <Link href="/" className="button button-sun mt-8">
            {t("العودة إلى الرئيسية")}
          </Link>
        </div>
      </main>
      <SiteFooter compact />
    </>
  );
}
