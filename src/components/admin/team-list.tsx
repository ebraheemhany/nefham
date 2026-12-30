"use client";

import { useState, useTransition } from "react";
import { invite, removeMember } from "@/app/[lang]/admin/actions";
import { useConfirm } from "@/components/site/confirm";

type Member = { id: string; name: string; email: string };

export function TeamList({ members: found, me }: { members: Member[]; me: string }) {
  const [members, setMembers] = useState(found);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, start] = useTransition();
  const { ask, confirm } = useConfirm();
  const run = (work: () => Promise<string | null>) => start(async () => setMessage((await work().catch(() => "لا يوجد اتصال. حاول مرة أخرى.")) ?? ""));

  return (
    <>
      {confirm}
      <ul className="admin-card team-list">
        {members.map((member) => (
          <li key={member.id}>
            <span>
              <strong>
                <bdi>{member.name}</bdi>
              </strong>
              <bdi dir="ltr">{member.email}</bdi>
            </span>
            {member.id === me ? (
              <span>أنت</span>
            ) : (
              <button
                type="button"
                className="text-link"
                disabled={busy}
                onClick={async () =>
                  (await ask(`لن يستطيع ${member.name} فتح لوحة التحكم. هل تزيله؟`, "أزله من الفريق")) &&
                  run(async () => {
                    const reply = await removeMember(member.id);
                    if (!reply.ok) return reply.message;
                    setMembers(reply.members);
                    return null;
                  })
                }
              >
                أزله من الفريق<span className="sr-only">: {member.name}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
      <section className="admin-card" aria-labelledby="invite-title">
        <h2 id="invite-title" className="font-display">
          أضف زميلًا
        </h2>
        <p>ينشئ زميلك حسابًا في الموقع، ثم يفتح رابط الدعوة. يعمل الرابط مرة واحدة ومدته 3 أيام، ومن يفتحه يستطيع تعديل كل شيء هنا.</p>
        {link ? (
          <div className="admin-row">
            <input readOnly dir="ltr" aria-label="رابط الدعوة" value={link} onFocus={(event) => event.target.select()} />
            <button
              type="button"
              className="button button-small button-blue"
              onClick={() =>
                navigator.clipboard.writeText(link).then(
                  () => setCopied(true),
                  () => setMessage("لم نتمكن من النسخ. حدّد الرابط وانسخه بيدك."),
                )
              }
            >
              {copied ? "نُسخ" : "انسخ الرابط"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="button button-blue"
            disabled={busy}
            onClick={() =>
              run(async () => {
                const reply = await invite();
                if (!reply.ok) return reply.message;
                setLink(`${window.location.origin}/admin/join?code=${reply.code}`);
                return null;
              })
            }
          >
            أنشئ رابط دعوة
          </button>
        )}
        <p role="alert" className="admin-error">
          {message}
        </p>
      </section>
    </>
  );
}
