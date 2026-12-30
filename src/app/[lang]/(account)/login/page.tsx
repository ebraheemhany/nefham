import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { LoginForm } from "@/components/account/forms";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("تسجيل الدخول"), robots: { index: false } };
}

export default function Page() {
  return <LoginForm />;
}
