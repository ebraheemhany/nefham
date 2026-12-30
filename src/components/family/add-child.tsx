"use client";

import { useActionState } from "react";
import { addChild } from "@/app/family/actions";

export function AddChild({ first }: { first: boolean }) {
  const [state, action, busy] = useActionState(addChild, { message: "", added: false });

  return (
    <form action={action} className="add-child">
      <h2 className="font-display">{first ? "أضف ابنك أو ابنتك" : "أضف حسابًا آخر"}</h2>
      <p>من صفحة «مكتبي» في حسابهم، يضغطون «أنشئ رمز متابعة»، ثم تكتب الرمز هنا.</p>
      <div className="add-child-row">
        <input name="code" aria-label="رمز المتابعة" placeholder="ABCD-2345" dir="ltr" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={12} required />
        <button type="submit" className="button button-blue" aria-disabled={busy}>
          {busy ? "لحظة…" : "أضف"}
        </button>
      </div>
      <p role="status" className={state.added ? "add-child-done" : "account-error"}>
        {state.message}
      </p>
    </form>
  );
}
