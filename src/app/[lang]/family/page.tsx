import { getT, Words } from "@/i18n/server";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/i18n/client";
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

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("أبنائي"), robots: { index: false } };
}

export default async function FamilyPage() {
  const t = await getT();
  return (
    <>
      <main>
        <section className="family-hero sky">
          <div className="shell">
            <div>
              <h1 className="font-display">{t("أبنائي")}</h1>
              <p>{t("أيام المذاكرة والنتائج والدروس التي تحتاج إلى مراجعة، في آخر سبعة أيام.")}</p>
            </div>
            <Image src="/islands/home.webp" alt="" width={1280} height={1100} sizes="(min-width: 64rem) 30rem, 70vw" preload draggable={false} />
          </div>
        </section>
        <div className="shell family">
          <Suspense
            fallback={
              <div className="family-wait" role="status">
                <span className="sr-only">{t("نحمّل التقارير")}</span>
              </div>
            }
          >
            <Reports />
          </Suspense>
        </div>
      </main>
      <SiteFooter compact />
    </>
  );
}

async function Reports() {
  const t = await getT();
  const user = await currentUser();
  if (!user) {
    return (
      <div className="family-note">
        <h2 className="font-display">{t("سجّل الدخول لترى أبناءك")}</h2>
        <p>{t("حساب ولي الأمر يعرض تقرير كل طالب أعطاك رمز متابعة.")}</p>
        <div className="account-actions">
          <Link href="/login" className="button button-blue">
            {t("سجّل الدخول")}
          </Link>
          <Link href="/signup" className="button button-quiet">
            {t("أنشئ حسابًا")}
          </Link>
        </div>
      </div>
    );
  }
  if (user.role !== "parent") {
    return (
      <div className="family-note">
        <h2 className="font-display">{t("هذه الصفحة لأولياء الأمور")}</h2>
        <p>{t("أنت داخل بحساب طالب. تقريرك وخطتك في مكتبك.")}</p>
        <Link href={DESK} className="button button-blue">
          {t("افتح مكتبي")}
        </Link>
      </div>
    );
  }
  const children = await childrenOf(user.id, t);
  return (
    <>
      {children.map((child) => (
        <ChildReport key={child.id} child={child} />
      ))}
      <Words of={["account", "family"]}>
        <AddChild first={children.length === 0} />
        <ParentAccount name={user.name} email={user.email} />
      </Words>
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

async function ChildReport({ child }: { child: Child }) {
  const t = await getT();
  const { report } = child;
  const quiet = !report || (report.answered === 0 && report.finished.length === 0);
  return (
    <article className="child">
      <header>
        <h2 className="font-display">
          <bdi>{child.name}</bdi>
        </h2>
        <p>{child.grade && report ? t("{name}، {period}", { name: child.grade.name, period: period(report, t) }) : t("لم يختر صفّه بعد.")}</p>
      </header>
      {report && !quiet && (
        <dl className="child-facts">
          <div>
            <dt>{t("أيام المذاكرة")}</dt>
            <dd>{t("{days} من 7", { days: report.days })}</dd>
          </div>
          <div>
            <dt>{t("الإجابات الصحيحة")}</dt>
            <dd>{t("{right} من {answered}", { right: report.right, answered: report.answered })}</dd>
          </div>
          <div>
            <dt>{t("أخطاء تنتظر المراجعة")}</dt>
            <dd>{child.waiting}</dd>
          </div>
        </dl>
      )}
      {quiet && <p>{t("لا مذاكرة مسجّلة في هذا الأسبوع.")}</p>}
      {report && !quiet && (
        <div className="child-lists">
          <div>
            <h3>{t("دروس اكتملت")}</h3>
            {report.finished.length > 0 ? (
              <ul>
                {report.finished.map((title) => (
                  <li key={title}>
                    <bdi>{title}</bdi>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t("لا دروس مكتملة هذا الأسبوع.")}</p>
            )}
          </div>
          <div>
            <h3>{t("تحتاج إلى مراجعة")}</h3>
            {report.weak.length > 0 ? (
              <ul>
                {report.weak.map((item) => (
                  <li key={item.href}>
                    {t.rich("{title}، {subject}: {right} من {total}", {
                      title: <bdi>{item.title}</bdi>,
                      subject: <bdi>{item.subject}</bdi>,
                      right: item.right,
                      total: item.total,
                    })}
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t("لا شيء الآن.")}</p>
            )}
          </div>
        </div>
      )}
      <footer>
        <Link href={bookWeakest(child)} className="button button-blue">
          {t("احجز حصة مع معلّم")}
        </Link>
        <form action={stopFollowing}>
          <input type="hidden" name="child" value={child.id} />
          <button type="submit" className="text-link">
            {t("أوقف المتابعة")}
            <span className="sr-only">: {child.name}</span>
          </button>
        </form>
      </footer>
    </article>
  );
}
