import Link from "next/link";
import { Render } from "@/components/home/render";
import { SiteFooter } from "@/components/site/chrome";

export default function NotFound() {
  return (
    <>
      <main className="soon sky">
        <div className="shell">
          <Render name="social" sizes="260px" eager className="mx-auto w-56" />
          <h1 className="section-title font-display mx-auto">لم نجد هذه الصفحة</h1>
          <p className="section-lead mx-auto">قد يكون الرابط ناقصًا أو تغيّر. اختر صفّك لتصل إلى دروسك.</p>
          <Link href="/#curriculum" className="button button-sun mt-8">
            اختر صفّك
          </Link>
        </div>
      </main>
      <SiteFooter compact />
    </>
  );
}
