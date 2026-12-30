import { getT } from "@/i18n/server";
import { Link } from "@/i18n/client";
import { TEACH } from "@/lib/site";
import { Render } from "./render";

export async function Teachers() {
  const t = await getT();
  return (
    <section id="teachers" className="teachers" aria-labelledby="teachers-title">
      <div className="shell teachers-panel">
        <div>
          <h2 id="teachers-title" className="section-title font-display">
            {t("عندك شرح يفهمه الجميع؟")}
          </h2>
          <p className="section-lead">{t("نفهم مجتمع يكبر بمعلّميه. اشرح درسًا واحدًا تتقنه، ليفهمه منك طلاب في أكثر من بلد.")}</p>
          <Link href={TEACH} className="button button-navy">
            {t("انضم كمعلّم")}
          </Link>
        </div>
        <Render name="medal" sizes="380px" className="drift" />
      </div>
    </section>
  );
}
