import Link from "next/link";
import { SOON } from "@/lib/site";
import { Render } from "./render";

export function Teachers() {
  return (
    <section id="teachers" className="teachers" aria-labelledby="teachers-title">
      <div className="shell teachers-panel">
        <div>
          <h2 id="teachers-title" className="section-title font-display">
            عندك شرح يفهمه الجميع؟
          </h2>
          <p className="section-lead">نفهم مجتمع يكبر بمعلّميه. اشرح درسًا واحدًا تتقنه، ليفهمه منك طلاب في أكثر من بلد.</p>
          <Link href={SOON} className="button button-navy">
            انضم كمعلّم
          </Link>
        </div>
        <Render name="medal" sizes="380px" className="drift" />
      </div>
    </section>
  );
}
