import { getT } from "@/i18n/server";
import { Link } from "@/i18n/client";
import { Render, type RenderName } from "@/components/home/render";
import { SKILLS } from "@/lib/site";

const all: { id: keyof typeof SKILLS; art: RenderName; title: string; text: string }[] = [
  { id: "programming", art: "laptop", title: "البرمجة", text: "اكتب برامج تحرّك روبوتًا." },
  { id: "languages", art: "bubbles", title: "لغة جديدة", text: "اسمع الجملة وانطقها ثم اختبر نفسك." },
  { id: "cv", art: "cv", title: "السيرة الذاتية", text: "اكتبها وحمّلها في صفحة واحدة." },
];

export async function OtherSkills({ except }: { except: keyof typeof SKILLS }) {
  const t = await getT();
  return (
    <nav aria-label={t("مهارات أخرى")} className="other-skills">
      <h2 className="font-display">{t("مهارات أخرى")}</h2>
      <ul>
        {t
          .all(all)
          .filter((item) => item.id !== except)
          .map((item) => (
            <li key={item.id}>
              <Link href={SKILLS[item.id]}>
                <Render name={item.art} sizes="140px" />
                <span>
                  <strong className="font-display">{item.title}</strong>
                  <span>{item.text}</span>
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </nav>
  );
}
