import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ApplicantCard } from "@/components/admin/applicant-card";
import { Gate } from "@/components/admin/gate";
import { applicantStates, listApplicants, type ApplicantState } from "@/lib/server/applicants";

export const metadata: Metadata = { title: "المعلّمون" };
const names: Record<ApplicantState, string> = { new: "جديدة", talking: "نتواصل معهم", accepted: "مقبولون", declined: "غير مناسبين" };

export default function TeachersPage({ searchParams }: PageProps<"/[lang]/admin/teachers">) {
  return (
    <>
      <h1 className="font-display">المعلّمون</h1>
      <Suspense fallback={<div className="admin-card admin-wait" />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: Pick<PageProps<"/[lang]/admin/teachers">, "searchParams">) {
  const asked = await searchParams;
  const status = applicantStates.find((state) => state === asked.status) ?? "new";
  const page = Math.max(0, Math.min(1000, Number.parseInt(String(asked.page ?? "0"), 10) || 0));
  return (
    <Gate
      page={async () => {
        const { applicants, more, counts } = await listApplicants(status, page);
        return (
          <>
            <nav aria-label="حالة الطلبات" className="admin-tabs">
              {applicantStates.map((state) => (
                <Link key={state} href={`/admin/teachers?status=${state}`} aria-current={state === status ? "page" : undefined}>
                  {names[state]} <b>{counts[state] ?? 0}</b>
                </Link>
              ))}
            </nav>
            {applicants.length === 0 ? (
              <p className="admin-card admin-empty">{status === "new" ? "لا طلبات جديدة. يظهر هنا كل معلّم يقدّم من صفحة «انضم كمعلّم»." : "لا طلبات في هذه القائمة."}</p>
            ) : (
              applicants.map((applicant) => <ApplicantCard key={applicant.details.code} applicant={applicant} />)
            )}
            {(page > 0 || more) && (
              <nav aria-label="الصفحات" className="admin-row">
                {page > 0 && (
                  <Link href={`/admin/teachers?status=${status}&page=${page - 1}`} className="button button-small button-quiet">
                    الأحدث
                  </Link>
                )}
                {more && (
                  <Link href={`/admin/teachers?status=${status}&page=${page + 1}`} className="button button-small button-quiet">
                    الأقدم
                  </Link>
                )}
              </nav>
            )}
          </>
        );
      }}
    />
  );
}
