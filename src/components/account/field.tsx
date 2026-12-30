"use client";

import { useT } from "@/i18n/client";
import { useId, useState, type InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
};

export function Field({ label, hint, error, value, onChange, type = "text", ...rest }: Props) {
  const t = useT();
  const id = useId();
  const [shown, setShown] = useState(false);
  const secret = type === "password";

  return (
    <div className="account-field">
      <label htmlFor={id}>{label}</label>
      <div>
        <input
          {...rest}
          id={id}
          type={secret && shown ? "text" : type}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
        {secret && (
          <button type="button" aria-pressed={shown} aria-label={t("إظهار كلمة السر")} onClick={() => setShown(!shown)}>
            {shown ? t("أخفِ") : t("أظهر")}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="account-error">
          {t(error)}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="account-hint">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
