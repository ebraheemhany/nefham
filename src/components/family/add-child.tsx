"use client";

import { useT } from "@/i18n/client";
import { useActionState } from "react";
import { addChild } from "@/app/[lang]/family/actions";

export function AddChild({ first }: { first: boolean }) {
  const t = useT();
  const [state, action, busy] = useActionState(addChild, { message: "", added: false });

  return (
    <form action={action} className="add-child">
      <h2 className="font-display">{first ? t("أضف ابنك أو ابنتك") : t("أضف حسابًا آخر")}</h2>
      <p>{t("من صفحة «مكتبي» في حسابهم، يضغطون «أنشئ رمز متابعة»، ثم تكتب الرمز هنا.")}</p>
      <div className="add-child-row">
        <input
          name="code"
          aria-label={t("رمز المتابعة")}
          placeholder="ABCD-2345"
          dir="ltr"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={12}
          required
        />
        <button type="submit" className="button button-blue" aria-disabled={busy}>
          {busy ? t("لحظة…") : t("أضف")}
        </button>
      </div>
      <p role="status" className={state.added ? "add-child-done" : "account-error"}>
        {t(state.message)}
      </p>
    </form>
  );
}
