import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { currentUser, type User } from "@/lib/server/auth";
import { canClaim, currentStaff } from "@/lib/server/staff";
import { ClaimButton } from "./claim-button";

/** Shows a page of the panel to the team, and to anyone else the way in. `page` runs only for the team. */
export function Gate({ page }: { page: (user: User) => Promise<ReactNode> }) {
  return (
    <Suspense
      fallback={
        <div className="admin-card admin-wait" role="status">
          <span className="sr-only">نحمّل الصفحة</span>
        </div>
      }
    >
      <Inside page={page} />
    </Suspense>
  );
}

async function Inside({ page }: { page: (user: User) => Promise<ReactNode> }) {
  const staff = await currentStaff();
  if (staff) return page(staff);
  const user = await currentUser();
  const free = user ? await canClaim() : false;
  return (
    <div className="admin-card">
      <h2 className="font-display">هذه الصفحة لفريق نفهم</h2>
      {free ? (
        <>
          <p>أنت أول من يفتح لوحة التحكم على هذا الجهاز، ولم يُعيَّن لها مسؤول بعد.</p>
          <ClaimButton />
        </>
      ) : (
        <>
          <p>{user ? `أنت داخل بحساب ${user.email}، وهو ليس من الفريق. اطلب من زميل رابط دعوة.` : "سجّل الدخول بحسابك في الفريق."}</p>
          <Link href={user ? "/" : "/login"} className="button button-blue">
            {user ? "ارجع إلى الموقع" : "سجّل الدخول"}
          </Link>
        </>
      )}
    </div>
  );
}
