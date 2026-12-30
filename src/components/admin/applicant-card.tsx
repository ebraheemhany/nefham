"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { removeApplicant, saveApplicant } from "@/app/[lang]/admin/actions";
import { useConfirm } from "@/components/site/confirm";
import { greetings, languageNames } from "./hello";
import type { ApplicantState, StoredApplicant } from "@/lib/server/applicants";

export const applicantNames: Record<ApplicantState, string> = { new: "جديد", talking: "نتواصل معه", accepted: "مقبول", declined: "غير مناسب" };
const when = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long" });

export function ApplicantCard({ applicant }: { applicant: StoredApplicant }) {
  const router = useRouter();
  const { details } = applicant;
  const [status, setStatus] = useState(applicant.status);
  const [note, setNote] = useState(applicant.note);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, start] = useTransition();
  const { ask, confirm } = useConfirm();
  const other = details.lang && details.lang !== "ar" ? details.lang : null;
  const hello = other
    ? greetings[other](details.name, details.code)
    : `أهلًا ${details.name}، معك فريق نفهم. وصلنا طلبك للانضمام معلّمًا (${details.subjects.join("، ")}). رقم الطلب ${details.code}.`;
  const facts: [string, string][] = [
    ["المواد", details.subjects.join("، ")],
    ["المناهج", details.countries.join("، ")],
    ["المراحل", details.levels.join("، ")],
    ["الخبرة", details.experience],
    ["الأوقات", details.times.join("، ")],
    ...(other ? [["لغة الموقع عنده", languageNames[other]] as [string, string]] : []),
    ["وصل", when.format(new Date(details.sentAt))],
  ];

  const save = (next: ApplicantState) =>
    start(async () => {
      const reply = await saveApplicant(details.code, next, note).catch(() => ({ ok: false as const, message: "لا يوجد اتصال. لم يُحفظ شيء." }));
      if (reply.ok) setStatus(next);
      setMessage(reply.ok ? { text: "حُفظ" } : { text: reply.message, bad: true });
      if (reply.ok) router.refresh();
    });

  return (
    <article className="admin-card booking-card" data-status={{ new: "new", talking: "confirmed", accepted: "done", declined: "cancelled" }[status]}>
      {confirm}
      <header>
        <h2 className="font-display">
          <bdi>{details.name}</bdi>
        </h2>
        <span className="booking-state">{applicantNames[status]}</span>
        <bdi dir="ltr">{details.code}</bdi>
      </header>
      <dl>
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd suppressHydrationWarning>{value}</dd>
          </div>
        ))}
      </dl>
      {details.about && (
        <p dir="auto" className="applicant-about">
          {details.about}
        </p>
      )}
      <label className="booking-note">
        <span>ملاحظة الفريق</span>
        <textarea rows={2} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />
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
        {details.link && (
          <a href={details.link} target="_blank" rel="noreferrer nofollow" className="button button-small button-quiet">
            شاهد شرحه
          </a>
        )}
        {(["talking", "accepted", "declined"] as const)
          .filter((state) => state !== status)
          .map((state) => (
            <button
              key={state}
              type="button"
              className={state === "accepted" ? "button button-small button-sun" : "text-link"}
              disabled={busy}
              onClick={() => save(state)}
            >
              {{ talking: "بدأنا التواصل", accepted: "اقبله", declined: "غير مناسب" }[state]}
            </button>
          ))}
        <button type="button" className="text-link" disabled={busy || note === applicant.note} onClick={() => save(status)}>
          احفظ الملاحظة
        </button>
        {status === "declined" && (
          <button
            type="button"
            className="text-link"
            disabled={busy}
            onClick={async () =>
              (await ask("يُحذف الطلب واسم صاحبه ورقمه نهائيًا. هل تحذفه؟", "احذف الطلب")) &&
              start(async () => {
                const reply = await removeApplicant(details.code).catch(() => ({ ok: false as const, message: "لا يوجد اتصال." }));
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
      {applicant.updatedBy && (
        <p className="admin-by">
          آخر تعديل: <bdi>{applicant.updatedBy}</bdi>
        </p>
      )}
    </article>
  );
}
