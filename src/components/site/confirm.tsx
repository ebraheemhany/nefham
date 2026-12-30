"use client";

import { useT } from "@/i18n/client";
import { useRef, useState } from "react";

type Question = { text: string; yes: string };

/** Asks before something that cannot be undone, in the site's own words and looks. */
export function useConfirm() {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<(yes: boolean) => void>(() => {});
  const [question, setQuestion] = useState<Question>({ text: "", yes: "" });

  function ask(text: string, yes: string) {
    setQuestion({ text, yes });
    dialog.current?.showModal();
    return new Promise<boolean>((resolve) => (answer.current = resolve));
  }
  const close = (yes: boolean) => {
    answer.current(yes);
    dialog.current?.close();
  };

  const confirm = (
    // Escape closes it too, and that means no. A press on the backdrop lands on the dialog itself.
    <dialog
      ref={dialog}
      className="confirm"
      aria-labelledby="confirm-text"
      onCancel={() => answer.current(false)}
      onClick={(event) => event.target === event.currentTarget && close(false)}
    >
      <div>
        <p id="confirm-text">{question.text}</p>
        <div>
          <button type="button" className="button button-danger" onClick={() => close(true)}>
            {question.yes}
          </button>
          <button type="button" autoFocus className="button button-quiet" onClick={() => close(false)}>
            {t("لا، ارجع")}
          </button>
        </div>
      </div>
    </dialog>
  );
  return { ask, confirm };
}
