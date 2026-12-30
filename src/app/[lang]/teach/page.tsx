import { getT, inAllLanguages, Words } from "@/i18n/server";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/site/chrome";
import { Teach } from "@/components/teach/teach";
import "../book/book.css";
import "./teach.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("انضم كمعلّم"),
    description: t("درّس مادتك على نفهم لطلاب مصر والخليج وSAT وIGCSE. أخبرنا ماذا تدرّس ومتى، ونتواصل معك."),
    alternates: inAllLanguages(t.lang, "/teach"),
  };
}

export default function TeachPage() {
  return (
    <Words of={["school", "book", "teach"]}>
      <Teach footer={<SiteFooter compact />} />
    </Words>
  );
}
