import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ClaimButton } from "@/components/admin/claim-button";
import { currentUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: "دعوة إلى الفريق", referrer: "no-referrer" };

export default function JoinPage({ searchParams }: PageProps<"/[lang]/admin/join">) {
  return (
    <>
      <h1 className="font-display">دعوة إلى فريق نفهم</h1>
      <Suspense fallback={<div className="admin-card admin-wait" />}>
        <Join searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Join({ searchParams }: Pick<PageProps<"/[lang]/admin/join">, "searchParams">) {
  const { code } = await searchParams;
  const user = await currentUser();
  return (
    <div className="admin-card">
      {typeof code !== "string" ? (
        <p>هذا الرابط ناقص. انسخه كاملًا كما وصلك.</p>
      ) : user ? (
        <>
          <p>
            تنضم بحساب <bdi dir="ltr">{user.email}</bdi>، فتستطيع تعديل المناهج والأسئلة والرد على طلبات الحجز.
          </p>
          <ClaimButton code={code} />
        </>
      ) : (
        <>
          <p>سجّل الدخول أو أنشئ حسابًا، ثم افتح رابط الدعوة مرة أخرى.</p>
          <div className="admin-row">
            <Link href="/login" className="button button-blue">
              سجّل الدخول
            </Link>
            <Link href="/signup" className="button button-quiet">
              أنشئ حسابًا
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
