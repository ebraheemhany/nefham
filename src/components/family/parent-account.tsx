"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Field } from "@/components/account/field";
import { deleteAccount, signOut } from "@/lib/account";

export function ParentAccount({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, start] = useTransition();
  const leave = (work: () => Promise<string | null>) =>
    start(async () => {
      const problem = await work();
      if (problem) setMessage(problem);
      else router.push("/");
    });

  return (
    <section className="parent-account" aria-label="حسابك">
      <p>
        <strong>
          <bdi>{name}</bdi>
        </strong>
        <br />
        <bdi dir="ltr">{email}</bdi>
      </p>
      <div className="account-actions">
        <button type="button" className="button button-quiet" disabled={busy} onClick={() => leave(signOut)}>
          اخرج من الحساب
        </button>
        <button type="button" className="text-link" aria-expanded={asking} onClick={() => setAsking(!asking)}>
          احذف الحساب
        </button>
      </div>
      {asking && (
        <form
          className="account-delete"
          onSubmit={(event) => {
            event.preventDefault();
            if (!password) return setMessage("اكتب كلمة السر لنتأكد أنك صاحب الحساب.");
            leave(() => deleteAccount(password));
          }}
        >
          <p>يُحذف حسابك وتتوقف متابعتك لأبنائك. حساباتهم تبقى كما هي.</p>
          <Field label="كلمة السر" type="password" autoComplete="current-password" dir="ltr" value={password} onChange={setPassword} />
          <button type="submit" className="button button-danger" disabled={busy}>
            احذف حسابي نهائيًا
          </button>
        </form>
      )}
      <p role="alert" className="account-error">
        {message}
      </p>
    </section>
  );
}
