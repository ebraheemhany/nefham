import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AddChild } from "@/components/family/add-child";
import { ParentAccount } from "@/components/family/parent-account";
import { SiteFooter } from "@/components/site/chrome";
import { countries } from "@/data/curriculum";
import { period } from "@/lib/report";
import { currentUser } from "@/lib/server/auth";
import { childrenOf, type Child } from "@/lib/server/family";
import { bookPath, DESK } from "@/lib/site";
import { stopFollowing } from "./actions";
import "@/app/account.css";

export const metadata: Metadata = { title: "أبنائي", robots: { index: false } };

export default function FamilyPage() {
  return (
    <>
      <main>
        <section className="family-hero sky">
          <div className="shell">
            <div>
              <h1 className="font-display">أبنائي</h1>
              <p>أيام المذاكرة والنتائج والدروس التي تحتاج إلى مراجعة، في آخر سبعة أيام.</p>
            </div>
            <Image src="/islands/home.webp" alt="" width={1280} height={1100} sizes="(min-width: 64rem) 30rem, 70vw" preload draggable={false} />
          </div>
        </section>
        <div className="shell family">
          <Suspense fallback={<div className="family-wait" role="status"><span className="sr-only">نحمّل التقارير</span></div>}>
            <Reports />
          </Suspense>
        </div>
      </main>
      <SiteFooter compact />
    </>
  );
}

async function Reports() {
  const user = await currentUser();
  if (!user) {
    return (
      <div className="family-note">
        <h2 className="font-display">سجّل الدخول لترى أبناءك</h2>
        <p>حساب ولي الأمر يعرض تقرير كل طالب أعطاك رمز متابعة.</p>
        <div className="account-actions">
          <Link href="/login" className="button button-blue">
            سجّل الدخول
          </Link>
          <Link href="/signup" className="button button-quiet">
            أنشئ حسابًا
          </Link>
        </div>
      </div>
    );
  }
  if (user.role !== "parent") {
    return (
      <div className="family-note">
        <h2 className="font-display">هذه الصفحة لأولياء الأمور</h2>
        <p>أنت داخل بحساب طالب. تقريرك وخطتك في مكتبك.</p>
        <Link href={DESK} className="button button-blue">
          افتح مكتبي
        </Link>
      </div>
    );
  }
  const children = await childrenOf(user.id);
  return (
    <>
      {children.map((child) => (
        <ChildReport key={child.id} child={child} />
      ))}
      <AddChild first={children.length === 0} />
      <ParentAccount name={user.name} email={user.email} />
    </>
  );
}

/** The weakest lesson, as a request for a tutor. */
function bookWeakest({ report, grade }: Child) {
  const [, , country, slug, subject, lesson] = report?.weak[0]?.href.split("/") ?? [];
  if (lesson) return bookPath(country, slug, subject, lesson);
  const first = countries.find((item) => item.id === grade?.country)?.grades.find((item) => item.slug === grade?.slug)?.subjects[0];
  return grade && first ? bookPath(grade.country, grade.slug, first.id) : "/book";
}

function ChildReport({ child }: { child: Child }) {
  const { report } = child;
  const quiet = !report || (report.answered === 0 && report.finished.length === 0);
  return (
    <article className="child">
      <header>
        <h2 className="font-display">
          <bdi>{child.name}</bdi>
        </h2>
        <p>{child.grade && report ? `${child.grade.name}، ${period(report)}` : "لم يختر صفّه بعد."}</p>
      </header>
      {report && !quiet && (
        <dl className="child-facts">
          <div>
            <dt>أيام المذاكرة</dt>
            <dd>{report.days} من 7</dd>
          </div>
          <div>
            <dt>الإجابات الصحيحة</dt>
            <dd>
              {report.right} من {report.answered}
            </dd>
          </div>
          <div>
            <dt>أخطاء تنتظر المراجعة</dt>
            <dd>{child.waiting}</dd>
          </div>
        </dl>
      )}
      {quiet && <p>لا مذاكرة مسجّلة في هذا الأسبوع.</p>}
      {report && !quiet && (
        <div className="child-lists">
          <div>
            <h3>دروس اكتملت</h3>
            {report.finished.length > 0 ? (
              <ul>
                {report.finished.map((title) => (
                  <li key={title}>
                    <bdi>{title}</bdi>
                  </li>
                ))}
              </ul>
            ) : (
              <p>لا دروس مكتملة هذا الأسبوع.</p>
            )}
          </div>
          <div>
            <h3>تحتاج إلى مراجعة</h3>
            {report.weak.length > 0 ? (
              <ul>
                {report.weak.map((item) => (
                  <li key={item.href}>
                    <bdi>{item.title}</bdi>، <bdi>{item.subject}</bdi>: {item.right} من {item.total}
                  </li>
                ))}
              </ul>
            ) : (
              <p>لا شيء الآن.</p>
            )}
          </div>
        </div>
      )}
      <footer>
        <Link href={bookWeakest(child)} className="button button-blue">
          احجز حصة مع معلّم
        </Link>
        <form action={stopFollowing}>
          <input type="hidden" name="child" value={child.id} />
          <button type="submit" className="text-link">
            أوقف المتابعة<span className="sr-only">: {child.name}</span>
          </button>
        </form>
      </footer>
    </article>
  );
}
