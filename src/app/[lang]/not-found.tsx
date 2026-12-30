import { getT } from "@/i18n/server";
import { Link } from "@/i18n/client";
import { Render } from "@/components/home/render";
import { SiteFooter } from "@/components/site/chrome";

export default async function NotFound() {
  const t = await getT();
  return (
    <>
      <main className="soon sky">
        <div className="shell">
          <Render name="social" sizes="260px" eager className="mx-auto w-56" />
          <h1 className="section-title font-display mx-auto">{t("لم نجد هذه الصفحة")}</h1>
          <p className="section-lead mx-auto">{t("قد يكون الرابط ناقصًا أو تغيّر. اختر صفّك لتصل إلى دروسك.")}</p>
          <Link href="/#curriculum" className="button button-sun mt-8">
            {t("اختر صفّك")}
          </Link>
        </div>
      </main>
      <SiteFooter compact />
    </>
  );
}
