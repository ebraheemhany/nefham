import { getT, Words } from "@/i18n/server";
import type { Metadata } from "next";
import { Desk } from "@/components/me/desk";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("مكتبي"),
    description: t("خطة أسبوعك، ودروس اليوم، ومراجعة أخطائك، وتقرير ترسله إلى ولي أمرك."),
  };
}

export default function DeskPage() {
  return (
    <Words of={["school", "titles", "steps", "account"]}>
      <Desk />
    </Words>
  );
}
