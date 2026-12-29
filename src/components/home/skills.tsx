import Link from "next/link";
import { SOON } from "@/lib/site";
import { Render, type RenderName } from "./render";

const skills: { image: RenderName; title: string; text: string; sizes: string }[] = [
  { image: "laptop", title: "البرمجة", text: "من أول سطر تكتبه إلى برنامج يعمل أمامك.", sizes: "(min-width: 64rem) 560px, 90vw" },
  { image: "bubbles", title: "لغة جديدة", text: "تسمعها وتنطقها، ثم تتكلّم بها.", sizes: "280px" },
  { image: "cv", title: "كتابة السيرة الذاتية", text: "صفحة واحدة واضحة تفتح لك باب المقابلة.", sizes: "280px" },
];

export function Skills() {
  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <div className="shell">
        <h2 id="skills-title" className="section-title font-display">
          مهارات لا تجدها في كتاب المدرسة
        </h2>
        <p className="section-lead">كورسات في المهارات الحياتية، تتعلّمها بجانب منهجك وبالسرعة التي تناسبك.</p>
        <ul className="skills">
          {skills.map((skill) => (
            <li key={skill.image} className={`skill skill-${skill.image}`}>
              <div>
                <h3 className="font-display">
                  <Link href={SOON}>{skill.title}</Link>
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
