import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountPage, ResetForm } from "@/components/account/forms";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("كلمة سر جديدة"), robots: { index: false }, referrer: "no-referrer" };
}

export default async function Page() {
  const t = await getT();
  return (
    <AccountPage island="bag" title={t("كلمة سر جديدة")} lead={t("اختر كلمة تتذكّرها ولا تستعملها في موقع آخر.")}>
      <Suspense fallback={<div className="account-wait" />}>
        <ResetForm />
      </Suspense>
    </AccountPage>
  );
}
