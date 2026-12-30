"use client";

import { Link, useT } from "@/i18n/client";
import { useRef, type CSSProperties, type PointerEvent } from "react";
import { BOOK } from "@/lib/site";
import { Render, type RenderName } from "./render";

/** Position in the scene, distance from the camera and rhythm of the float. */
const objects: { name: RenderName; className: string; depth: number; float: number }[] = [
  { name: "chemistry", className: "obj-flask", depth: 26, float: 7 },
  { name: "books", className: "obj-books", depth: 40, float: 8.5 },
  { name: "cap", className: "obj-cap", depth: 34, float: 6.5 },
  { name: "physics", className: "obj-atom", depth: 18, float: 9 },
  { name: "social", className: "obj-globe", depth: 44, float: 7.5 },
  { name: "pencil", className: "obj-pencil", depth: 30, float: 6 },
];

export function Hero() {
  const t = useT();
  const scene = useRef<HTMLElement>(null);

  function follow(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !scene.current) return;
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    scene.current.style.setProperty("--mx", x.toFixed(3));
    scene.current.style.setProperty("--my", y.toFixed(3));
  }

  return (
    <section ref={scene} className="hero sky" onPointerMove={follow} aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title" className="font-display">
          {t("كل درس في منهجك")} <span>{t("بشرح تفهمه")}</span>
        </h1>
        <p>{t("فيديوهات تشرح مناهج مصر والخليج وSAT وIGCSE، ومعلّم يشرح لك مباشرة حين تحتاج إليه.")}</p>
        <div className="hero-actions">
          <a href="#curriculum" className="button button-sun">
            {t("اختر صفّك")}
          </a>
          <Link href={BOOK} className="button button-glass">
            {t("احجز حصة مع معلّم")}
          </Link>
        </div>
      </div>
      <div aria-hidden className="scene">
        <Render name="cloud" sizes="420px" eager className="cloud cloud-far" />
        <div className="ribbon" style={{ "--d": 12 } as CSSProperties}>
          <Render name="ribbon" sizes="(min-width: 64rem) 1000px, 130vw" eager />
        </div>
        {objects.map(({ name, className, depth, float }, i) => (
          <div key={name} className={`obj ${className}`} style={{ "--d": depth, "--float": `${float}s`, "--i": i } as CSSProperties}>
            <Render name={name} sizes="260px" eager />
          </div>
        ))}
        <Render name="cloud" sizes="720px" eager className="cloud cloud-right" />
        <Render name="cloud" sizes="720px" eager className="cloud cloud-left" />
      </div>
    </section>
  );
}
