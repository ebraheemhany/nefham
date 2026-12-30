import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookingCard } from "@/components/admin/booking-card";
import { Gate } from "@/components/admin/gate";
import { bookingStates, listBookings, type BookingState } from "@/lib/server/bookings";

export const metadata: Metadata = { title: "طلبات الحجز" };
const names: Record<BookingState, string> = { new: "جديدة", confirmed: "مؤكدة", done: "تمّت", cancelled: "ملغاة" };

export default function BookingsPage({ searchParams }: PageProps<"/[lang]/admin/bookings">) {
  return (
    <>
      <h1 className="font-display">طلبات الحجز</h1>
      <Suspense fallback={<div className="admin-card admin-wait" />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: Pick<PageProps<"/[lang]/admin/bookings">, "searchParams">) {
  const asked = await searchParams;
  const status = bookingStates.find((state) => state === asked.status) ?? "new";
  const page = Math.max(0, Math.min(1000, Number.parseInt(String(asked.page ?? "0"), 10) || 0));
  return (
    <Gate
      page={async () => {
        const { bookings, more, counts } = await listBookings(status, page);
        return (
          <>
            <nav aria-label="حالة الطلبات" className="admin-tabs">
              {bookingStates.map((state) => (
                <Link key={state} href={`/admin/bookings?status=${state}`} aria-current={state === status ? "page" : undefined}>
                  {names[state]} <b>{counts[state] ?? 0}</b>
                </Link>
              ))}
            </nav>
            {bookings.length === 0 ? (
              <p className="admin-card admin-empty">{status === "new" ? "لا طلبات جديدة. يظهر هنا كل طلب يُرسل من صفحة «احجز حصة»." : "لا طلبات في هذه القائمة."}</p>
            ) : (
              bookings.map((booking) => <BookingCard key={booking.details.code} booking={booking} />)
            )}
            {(page > 0 || more) && (
              <nav aria-label="الصفحات" className="admin-row">
                {page > 0 && (
                  <Link href={`/admin/bookings?status=${status}&page=${page - 1}`} className="button button-small button-quiet">
                    الأحدث
                  </Link>
                )}
                {more && (
                  <Link href={`/admin/bookings?status=${status}&page=${page + 1}`} className="button button-small button-quiet">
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
