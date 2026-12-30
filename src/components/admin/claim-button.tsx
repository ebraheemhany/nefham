"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { claim, join } from "@/app/[lang]/admin/actions";

/** Becomes the first member on a developer's computer, or joins with a colleague's link. */
export function ClaimButton({ code }: { code?: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, start] = useTransition();
  return (
    <>
      <button
        type="button"
        className="button button-blue"
        disabled={busy}
        onClick={() =>
          start(async () => {
            const reply = await (code ? join(code) : claim()).catch(() => ({ ok: false as const, message: "لا يوجد اتصال. حاول مرة أخرى." }));
            if (!reply.ok) return setMessage(reply.message);
            router.push("/admin");
            router.refresh();
          })
        }
      >
        {code ? "انضم إلى الفريق" : "أنا المسؤول"}
      </button>
      <p role="alert" className="admin-error">
        {message}
      </p>
    </>
  );
}
