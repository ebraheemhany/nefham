import { getT, inAllLanguages, Words } from "@/i18n/server";
import type { Metadata } from "next";
import { LanguageList } from "@/components/skills/language-list";
import { OtherSkills } from "@/components/skills/other-skills";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("تعلّم لغة جديدة"),
    description: t("جمل تحتاجها كل يوم بالإنجليزية والفرنسية والألمانية: تسمعها، وتنطقها، ثم تختبر نفسك."),
    alternates: inAllLanguages(t.lang, "/skills/languages"),
  };
}

export default async function LanguagesPage() {
  const t = await getT();
  return (
    <main className="skill-page">
      <section className="skill-top sky">
        <div className="shell">
          <h1 className="font-display">{t("تكلّم من أول يوم")}</h1>
          <p>{t("اختر موقفًا تمر به كل يوم، وتعلّم ما يقال فيه: تسمع الجملة، ثم تنطقها، ثم تختبر نفسك.")}</p>
        </div>
      </section>
      <div className="shell skill-body">
        <Words of={["steps", "skills"]}>
          <LanguageList />
        </Words>
        <OtherSkills except="languages" />
      </div>
    </main>
  );
}
