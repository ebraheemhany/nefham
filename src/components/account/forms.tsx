"use client";

import Image from "next/image";
import { Link, useGo, useT } from "@/i18n/client";
import { inLang } from "@/i18n/config";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { askAccounts, signedIn, type Account } from "@/lib/account";
import { DESK, FAMILY } from "@/lib/site";
import { Field } from "./field";

type Errors = Record<string, string | undefined>;
const emailProblem = (email: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? undefined : "اكتب بريدًا إلكترونيًا صحيحًا، مثل name@example.com.");
const passwordProblem = (password: string) => (password.length < 8 ? "اختر كلمة سر من 8 أحرف على الأقل." : undefined);

/** Island on one side, form on the other. */
export function AccountPage({ island, title, lead, children }: { island: "bag" | "home"; title: string; lead: string; children: ReactNode }) {
  return (
    <main className="account sky">
      <div className="shell account-grid">
        <div className="account-side">
          <h1 className="font-display">{title}</h1>
          <p>{lead}</p>
          <div aria-hidden className="account-island">
            <Image
              key={island}
              src={`/islands/${island}.webp`}
              alt=""
              width={1280}
              height={1100}
              sizes="(min-width: 64rem) 36rem, 17rem"
              loading="eager"
              draggable={false}
            />
          </div>
        </div>
        <div className="account-panel">{children}</div>
      </div>
    </main>
  );
}

/** Holds what every account form shares: one request at a time, and focus on the first problem. */
function useForm() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent, found: Errors, send: () => Promise<string | null>) {
    event.preventDefault();
    if (busy) return;
    setMessage("");
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    const problem = await send();
    if (problem) {
      setMessage(problem);
      setBusy(false);
    }
  }
  return { form, errors, message, busy, setBusy, submit };
}

function Send({ busy, message, children }: { busy: boolean; message: string; children: ReactNode }) {
  const t = useT();
  return (
    <>
      <p role="alert" className="account-error account-message">
        {t(message)}
      </p>
      <button type="submit" className="button button-blue account-send" aria-disabled={busy}>
        {busy ? t("لحظة…") : children}
      </button>
    </>
  );
}

const homeOf = (account: Account) => (account.role === "parent" ? FAMILY : DESK);

export function LoginForm() {
  const t = useT();
  const go = useGo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { form, errors, message, busy, submit } = useForm();

  return (
    <AccountPage island="bag" title={t("أهلًا بعودتك")} lead={t("خطتك ودروسك وأخطاؤك كما تركتها، على أي جهاز.")}>
      <form
        ref={form}
        noValidate
        onSubmit={(event) =>
          submit(event, { email: emailProblem(email), password: password ? undefined : "اكتب كلمة السر." }, async () => {
            const reply = await askAccounts<{ user: Account }>("sign-in/email", { email: email.trim(), password });
            if (!reply.ok) return reply.message;
            await signedIn(reply.data.user);
            go(homeOf(reply.data.user));
            return null;
          })
        }
      >
        <h2 className="font-display">{t("تسجيل الدخول")}</h2>
        <Field label={t("البريد الإلكتروني")} type="email" autoComplete="email" inputMode="email" dir="ltr" value={email} onChange={setEmail} error={errors.email} />
        <Field label={t("كلمة السر")} type="password" autoComplete="current-password" dir="ltr" value={password} onChange={setPassword} error={errors.password} />
        <Link href="/forgot" className="text-link account-forgot">
          {t("نسيت كلمة السر؟")}
        </Link>
        <Send busy={busy} message={message}>
          {t("ادخل")}
        </Send>
        <p className="account-other">
          {t("ليس عندك حساب؟")}{" "}
          <Link href="/signup" className="text-link">
            {t("أنشئ حسابًا")}
          </Link>
        </p>
      </form>
    </AccountPage>
  );
}

const accountKinds = [
  { role: "student", label: "طالب", title: "خذ تقدّمك معك", lead: "حسابك يحمل خطتك ونتائجك وأخطاءك إلى أي جهاز تدخل منه.", name: "اسمك", island: "bag" },
  {
    role: "parent",
    label: "ولي أمر",
    title: "تابع أبناءك",
    lead: "ترى أيام مذاكرتهم ونتائجهم والدروس التي تحتاج إلى مراجعة.",
    name: "اسمك كما يعرفه أبناؤك",
    island: "home",
  },
] as const;

export function SignupForm() {
  const t = useT();
  const go = useGo();
  const [role, setRole] = useState<Account["role"]>("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { form, errors, message, busy, submit } = useForm();
  const kinds = t.all(accountKinds);
  const kind = kinds.find((item) => item.role === role) ?? kinds[0];

  return (
    <AccountPage island={kind.island} title={kind.title} lead={kind.lead}>
      <form
        ref={form}
        noValidate
        onSubmit={(event) =>
          submit(event, { name: name.trim().length < 2 ? "اكتب اسمك." : undefined, email: emailProblem(email), password: passwordProblem(password) }, async () => {
            const reply = await askAccounts<{ user: Account }>("sign-up/email", { name: name.trim(), email: email.trim(), password, role });
            if (!reply.ok) return reply.message;
            await signedIn(reply.data.user);
            go(homeOf(reply.data.user));
            return null;
          })
        }
      >
        <h2 className="font-display">{t("حساب جديد")}</h2>
        <fieldset className="account-kinds">
          <legend>{t("أنا")}</legend>
          {kinds.map((item) => (
            <label key={item.role}>
              <input type="radio" name="role" className="sr-only" checked={role === item.role} onChange={() => setRole(item.role)} />
              {item.label}
            </label>
          ))}
        </fieldset>
        <Field label={kind.name} autoComplete="name" maxLength={60} value={name} onChange={setName} error={errors.name} />
        <Field label={t("البريد الإلكتروني")} type="email" autoComplete="email" inputMode="email" dir="ltr" value={email} onChange={setEmail} error={errors.email} />
        <Field
          label={t("كلمة السر")}
          type="password"
          autoComplete="new-password"
          dir="ltr"
          maxLength={128}
          hint={t("8 أحرف على الأقل.")}
          value={password}
          onChange={setPassword}
          error={errors.password}
        />
        <Send busy={busy} message={message}>
          {t("أنشئ الحساب")}
        </Send>
        {role === "student" && <p className="account-hint">{t("إن كان عمرك أقل من 18 عامًا، فأنشئ الحساب بعلم ولي أمرك.")}</p>}
        <p className="account-other">
          {t("عندك حساب؟")}{" "}
          <Link href="/login" className="text-link">
            {t("سجّل الدخول")}
          </Link>
        </p>
      </form>
    </AccountPage>
  );
}

export function ForgotForm() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const { form, errors, message, busy, submit } = useForm();

  return (
    <AccountPage island="bag" title={t("نسيت كلمة السر؟")} lead={t("اكتب بريدك، ونرسل إليك رابطًا تختار منه كلمة سر جديدة.")}>
      {sent ? (
        <div role="status">
          <h2 className="font-display">{t("راجع بريدك")}</h2>
          <p>
            {t.rich("إن كان للبريد {email} حساب عندنا، فستصل إليه رسالة فيها رابط يعمل ساعة واحدة. قد تجدها في مجلد الرسائل غير المرغوب فيها.", {
              email: <bdi dir="ltr">{email.trim()}</bdi>,
            })}
          </p>
          <Link href="/login" className="button button-blue account-send">
            {t("ارجع إلى تسجيل الدخول")}
          </Link>
        </div>
      ) : (
        <form
          ref={form}
          noValidate
          onSubmit={(event) =>
            submit(event, { email: emailProblem(email) }, async () => {
              const reply = await askAccounts("request-password-reset", { email: email.trim(), redirectTo: inLang(t.lang, "/reset") });
              if (!reply.ok) return reply.message;
              setSent(true);
              return null;
            })
          }
        >
          <Field label={t("البريد الإلكتروني")} type="email" autoComplete="email" inputMode="email" dir="ltr" value={email} onChange={setEmail} error={errors.email} />
          <Send busy={busy} message={message}>
            {t("أرسل الرابط")}
          </Send>
          <p className="account-other">
            <Link href="/login" className="text-link">
              {t("ارجع إلى تسجيل الدخول")}
            </Link>
          </p>
        </form>
      )}
    </AccountPage>
  );
}

export function ResetForm() {
  const t = useT();
  const token = useSearchParams().get("token");
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const { form, errors, message, busy, submit } = useForm();

  return done ? (
    <div role="status">
      <h2 className="font-display">{t("تغيّرت كلمة السر")}</h2>
      <p>{t("سجّل الدخول بكلمة السر الجديدة. خرجنا من حسابك على كل الأجهزة الأخرى.")}</p>
      <Link href="/login" className="button button-blue account-send">
        {t("سجّل الدخول")}
      </Link>
    </div>
  ) : !token ? (
    <div>
      <h2 className="font-display">{t("الرابط لا يعمل")}</h2>
      <p>{t("انتهت مدته أو استُعمل من قبل. اطلب رابطًا جديدًا.")}</p>
      <Link href="/forgot" className="button button-blue account-send">
        {t("اطلب رابطًا جديدًا")}
      </Link>
    </div>
  ) : (
    <form
      ref={form}
      noValidate
      onSubmit={(event) =>
        submit(event, { password: passwordProblem(password) }, async () => {
          const reply = await askAccounts("reset-password", { newPassword: password, token });
          if (!reply.ok) return reply.message;
          setDone(true);
          return null;
        })
      }
    >
      <Field
        label={t("كلمة السر الجديدة")}
        type="password"
        autoComplete="new-password"
        dir="ltr"
        maxLength={128}
        hint={t("8 أحرف على الأقل.")}
        value={password}
        onChange={setPassword}
        error={errors.password}
      />
      <Send busy={busy} message={message}>
        {t("احفظ كلمة السر")}
      </Send>
    </form>
  );
}
