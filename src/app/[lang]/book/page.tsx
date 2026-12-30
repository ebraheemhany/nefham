import { getT, inAllLanguages, Words } from "@/i18n/server";
import type { Metadata } from "next";
import { Booking } from "@/components/book/booking";
import { SiteFooter } from "@/components/site/chrome";
import "./book.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("احجز حصة مع معلّم"),
    description: t("اختر المادة والدرس واليوم والساعة، ويشرح لك معلّم في حصة مباشرة. مناهج مصر والسعودية والإمارات وقطر والكويت وSAT وIGCSE."),
    alternates: inAllLanguages(t.lang, "/book"),
  };
}

export default function BookPage() {
  return (
    <Words of={["school", "titles", "book"]}>
      <Booking footer={<SiteFooter compact />} />
    </Words>
  );
}
