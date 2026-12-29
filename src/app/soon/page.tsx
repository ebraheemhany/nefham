import type { Metadata } from "next";
import Link from "next/link";
import { Render } from "@/components/home/render";
import { SiteFooter } from "@/components/site/chrome";

export const metadata: Metadata = {
  title: "قريبًا",
  robots: { index: false },
};

export default function Soon() {
  return (
    <>
      <main className="soon sky">
        <div className="shell">
          <Render name="pencil" sizes="260px" eager className="mx-auto w-56" />
          <h1 className="section-title font-display mx-auto">نجهّز هذه الصفحة</h1>
          <p className="section-lead mx-auto">لم تكتمل بعد. يمكنك الآن اختيار صفّك وتجربة درس من الصفحة الرئيسية.</p>
          <Link href="/" className="button button-sun mt-8">
            العودة إلى الرئيسية
          </Link>
        </div>
      </main>
      <SiteFooter compact />
    </>
  );
}
