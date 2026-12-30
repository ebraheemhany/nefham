import { getT, inAllLanguages, Words } from "@/i18n/server";
import type { Metadata } from "next";
import { CodeCourse } from "@/components/skills/code-course";
import { OtherSkills } from "@/components/skills/other-skills";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("تعلّم البرمجة"),
    description: t("عشر مراحل تكتب فيها برامج حقيقية بلغة بايثون تحرّك روبوتًا: الأوامر والتكرار والشرط، حتى تصنع أمرًا بنفسك."),
    alternates: inAllLanguages(t.lang, "/skills/programming"),
  };
}

export default async function ProgrammingPage() {
  const t = await getT();
  return (
    <main className="skill-page">
      <section className="skill-top sky">
        <div className="shell">
          <h1 className="font-display">{t("اكتب، والروبوت ينفّذ")}</h1>
          <p>{t("عشر مراحل في البرمجة، من أول أمر تكتبه إلى أمر تصنعه بنفسك. تكتب بصيغة لغة بايثون.")}</p>
        </div>
      </section>
      <div className="shell skill-body">
        <Words of={["steps", "skills"]}>
          <CodeCourse />
        </Words>
        <OtherSkills except="programming" />
      </div>
    </main>
  );
}
