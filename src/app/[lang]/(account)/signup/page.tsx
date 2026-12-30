import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { SignupForm } from "@/components/account/forms";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("حساب جديد"), robots: { index: false } };
}

export default function Page() {
  return <SignupForm />;
}
