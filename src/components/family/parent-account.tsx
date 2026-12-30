"use client";

import { useGo, useT } from "@/i18n/client";
import { useState, useTransition } from "react";
import { Field } from "@/components/account/field";
import { deleteAccount, signOut } from "@/lib/account";

export function ParentAccount({ name, email }: { name: string; email: string }) {
  const t = useT();
  const go = useGo();
  const [message, setMessage] = useState("");
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, start] = useTransition();
  const leave = (work: () => Promise<string | null>) =>
    start(async () => {
      const problem = await work();
      if (problem) setMessage(t(problem));
      else go("/");
    });

  return (
    <section className="parent-account" aria-label={t("حسابك")}>
      <p>
        <strong>
          <bdi>{name}</bdi>
        </strong>
        <br />
        <bdi dir="ltr">{email}</bdi>
      </p>
      <div className="account-actions">
        <button type="button" className="button button-quiet" disabled={busy} onClick={() => leave(signOut)}>
          {t("اخرج من الحساب")}
        </button>
        <button type="button" className="text-link" aria-expanded={asking} onClick={() => setAsking(!asking)}>
          {t("احذف الحساب")}
        </button>
      </div>
      {asking && (
        <form
          className="account-delete"
          onSubmit={(event) => {
            event.preventDefault();
            if (!password) return setMessage(t("اكتب كلمة السر لنتأكد أنك صاحب الحساب."));
            leave(() => deleteAccount(password));
          }}
        >
          <p>{t("يُحذف حسابك وتتوقف متابعتك لأبنائك. حساباتهم تبقى كما هي.")}</p>
          <Field label={t("كلمة السر")} type="password" autoComplete="current-password" dir="ltr" value={password} onChange={setPassword} />
          <button type="submit" className="button button-danger" disabled={busy}>
            {t("احذف حسابي نهائيًا")}
          </button>
        </form>
      )}
      <p role="alert" className="account-error">
        {message}
      </p>
    </section>
  );
}
