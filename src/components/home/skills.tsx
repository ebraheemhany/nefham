import { getT } from "@/i18n/server";
import { Link } from "@/i18n/client";
import { SKILLS } from "@/lib/site";
import { Render, type RenderName } from "./render";

const skills: { image: RenderName; href: string; title: string; text: string; sizes: string }[] = [
  { image: "laptop", href: SKILLS.programming, title: "البرمجة", text: "اكتب أول برنامج لك، وروبوت صغير ينفّذه أمامك.", sizes: "(min-width: 64rem) 560px, 90vw" },
  { image: "bubbles", href: SKILLS.languages, title: "لغة جديدة", text: "جمل تحتاجها كل يوم. تسمعها وتنطقها.", sizes: "280px" },
  { image: "cv", href: SKILLS.cv, title: "السيرة الذاتية", text: "اكتبها مع نصائح، وحمّلها PDF.", sizes: "280px" },
];

export async function Skills() {
  const t = await getT();
  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <div className="shell">
        <h2 id="skills-title" className="section-title font-display">
          {t("مهارات لا تجدها في كتاب المدرسة")}
        </h2>
        <p className="section-lead">{t("كورسات في المهارات الحياتية، تتعلّمها بجانب منهجك وبالسرعة التي تناسبك.")}</p>
        <ul className="skills">
          {t.all(skills).map((skill) => (
            <li key={skill.image} className={`skill skill-${skill.image}`}>
              <div>
                <h3 className="font-display">
                  <Link href={skill.href}>{skill.title}</Link>
                </h3>
                <p>{skill.text}</p>
              </div>
              <Render name={skill.image} sizes={skill.sizes} className="drift" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
