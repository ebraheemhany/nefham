import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountPage, ResetForm } from "@/components/account/forms";

export const metadata: Metadata = { title: "كلمة سر جديدة", robots: { index: false }, referrer: "no-referrer" };

export default function Page() {
  return (
    <AccountPage island="bag" title="كلمة سر جديدة" lead="اختر كلمة تتذكّرها ولا تستعملها في موقع آخر.">
      <Suspense fallback={<div className="account-wait" />}>
        <ResetForm />
      </Suspense>
    </AccountPage>
  );
}
