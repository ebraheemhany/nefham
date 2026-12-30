import { getT, Words } from "@/i18n/server";
import type { Metadata } from "next";
import { Review } from "@/components/me/review";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("مراجعة أخطائك"), robots: { index: false } };
}

export default function ReviewPage() {
  return (
    <Words of={["quiz"]}>
      <Review />
    </Words>
  );
}
