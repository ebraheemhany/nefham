"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { removeBooking, saveBooking } from "@/app/[lang]/admin/actions";
import { useConfirm } from "@/components/site/confirm";
import { dayLabel } from "@/lib/dates";
import { greetings, languageNames } from "./hello";
import type { BookingState, StoredBooking } from "@/lib/server/bookings";

export const stateNames: Record<BookingState, string> = { new: "جديد", confirmed: "مؤكد", done: "تمّت الحصة", cancelled: "ملغى" };
const when = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
const places: Record<string, string> = {
  "Africa/Cairo": "بتوقيت مصر",
  "Asia/Riyadh": "بتوقيت السعودية",
  "Asia/Dubai": "بتوقيت الإمارات",
  "Asia/Qatar": "بتوقيت قطر",
  "Asia/Kuwait": "بتوقيت الكويت",
};

export function BookingCard({ booking }: { booking: StoredBooking }) {
  const router = useRouter();
  const { details } = booking;
  const [status, setStatus] = useState(booking.status);
  const [note, setNote] = useState(booking.note);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, start] = useTransition();
  const { ask, confirm } = useConfirm();
  const topic = details.lesson ? `${details.subject}: ${details.lesson}` : details.subject;
  const time = `${dayLabel(details.day)}، ${details.time} ${places[details.timeZone] ?? `(${details.timeZone})`}`;
  const other = details.lang && details.lang !== "ar" ? details.lang : null;
  const hello = other
    ? greetings[other](details.student, details.code)
    : `أهلًا ${details.student}، معك فريق نفهم. وصلنا طلب حصة ${topic}، يوم ${time}. رقم الطلب ${details.code}.`;

  const save = (next: BookingState) =>
    start(async () => {
      const reply = await saveBooking(details.code, next, note).catch(() => ({ ok: false as const, message: "لا يوجد اتصال. لم يُحفظ شيء." }));
      if (reply.ok) setStatus(next);
      setMessage(reply.ok ? { text: "حُفظ" } : { text: reply.message, bad: true });
      if (reply.ok) router.refresh();
    });

  return (
    <article className="admin-card booking-card" data-status={status}>
      {confirm}
      <header>
        <h2 className="font-display">
          <bdi>{details.student}</bdi>
        </h2>
        <span className="booking-state">{stateNames[status]}</span>
        <bdi dir="ltr">{details.code}</bdi>
      </header>
      <dl>
        <div>
          <dt>الحصة</dt>
          <dd>
            <bdi>{topic}</bdi>
          </dd>
        </div>
        <div>
          <dt>الصف</dt>
          <dd>
            {details.grade}، {details.country}
          </dd>
        </div>
        <div>
          <dt>الموعد المطلوب</dt>
          <dd>{time}</dd>
        </div>
        <div>
          <dt>يحتاج إلى</dt>
          <dd>{details.need}</dd>
        </div>
        {other && (
          <div>
            <dt>لغة الموقع عنده</dt>
            <dd>{languageNames[other]}</dd>
          </div>
        )}
        {details.note && (
          <div>
            <dt>كتب الطالب</dt>
            <dd dir="auto">{details.note}</dd>
          </div>
        )}
        <div>
          <dt>وصل</dt>
          <dd suppressHydrationWarning>{when.format(new Date(details.sentAt))}</dd>
        </div>
      </dl>
      <label className="booking-note">
        <span>ملاحظة الفريق</span>
        <textarea rows={2} maxLength={1000} placeholder="اسم المعلّم، أو موعد بديل" value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <div className="admin-row">
        <a
          href={`https://wa.me/${details.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(hello)}`}
          target="_blank"
          rel="noreferrer"
          className="button button-small button-blue"
        >
          كلّمه على واتساب <bdi dir="ltr">{details.whatsapp}</bdi>
        </a>
        {status === "new" && (
          <button type="button" className="button button-small button-sun" disabled={busy} onClick={() => save("confirmed")}>
            أكّد الموعد
          </button>
        )}
        {status === "confirmed" && (
          <button type="button" className="button button-small button-sun" disabled={busy} onClick={() => save("done")}>
            تمّت الحصة
          </button>
        )}
        <button type="button" className="button button-small button-quiet" disabled={busy || note === booking.note} onClick={() => save(status)}>
          احفظ الملاحظة
        </button>
        {status === "cancelled" || status === "done" ? (
          <button type="button" className="text-link" disabled={busy} onClick={() => save("new")}>
            أعده إلى الجديد
          </button>
        ) : (
          <button type="button" className="text-link" disabled={busy} onClick={() => save("cancelled")}>
            ألغِ الطلب
          </button>
        )}
        {status === "cancelled" && (
          <button
            type="button"
            className="text-link"
            disabled={busy}
            onClick={async () =>
              (await ask("يُحذف الطلب واسم الطالب ورقمه نهائيًا. هل تحذفه؟", "احذف الطلب")) &&
              start(async () => {
                const reply = await removeBooking(details.code).catch(() => ({ ok: false as const, message: "لا يوجد اتصال." }));
                if (reply.ok) router.refresh();
                else setMessage({ text: reply.message, bad: true });
              })
            }
          >
            احذفه نهائيًا
          </button>
        )}
        <p role="status" data-bad={message?.bad ?? false} className="admin-said">
          {message?.text}
        </p>
      </div>
      {booking.updatedBy && (
        <p className="admin-by">
          آخر تعديل: <bdi>{booking.updatedBy}</bdi>
        </p>
      )}
    </article>
  );
}
