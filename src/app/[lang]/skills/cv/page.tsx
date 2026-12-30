import { getT, inAllLanguages, Words } from "@/i18n/server";
import type { Metadata } from "next";
import { CvBuilder } from "@/components/skills/cv-builder";
import { OtherSkills } from "@/components/skills/other-skills";
import "@/app/account.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("اكتب سيرتك الذاتية"),
    description: t("اكتب سيرتك بالعربية أو الإنجليزية أو الفرنسية أو الألمانية في صفحة واحدة، مع نصائح وأنت تكتب، وحمّلها PDF."),
    alternates: inAllLanguages(t.lang, "/skills/cv"),
  };
}

export default async function CvPage() {
  const t = await getT();
  return (
    <main className="skill-page">
      <section className="skill-top sky">
        <div className="shell">
          <h1 className="font-display">{t("صفحة واحدة تفتح لك الباب")}</h1>
          <p>{t("اكتب، وترى سيرتك تكتمل أمامك. نقترح عليك ما ينقصها، ثم تحمّلها جاهزة للإرسال.")}</p>
        </div>
      </section>
      <div className="shell skill-body">
        <Words of={["skills"]}>
          <CvBuilder />
        </Words>
        <OtherSkills except="cv" />
      </div>
    </main>
  );
}
