"use client";

import Image from "next/image";
import { Link, useT } from "@/i18n/client";
import { useEffect, useState, useTransition } from "react";
import { myFollowers, newFollowCode, removeFollower } from "@/app/[lang]/family/actions";
import { Field } from "@/components/account/field";
import { deleteAccount, signOut, useAccount } from "@/lib/account";
import { formatDate } from "@/lib/dates";
import { useInBrowser } from "@/lib/store";

/** For a visitor without an account: why to make one. For a student: their account and who follows them. */
export function AccountPanel() {
  const t = useT();
  const account = useAccount();
  const ready = useInBrowser();
  if (!ready) return null;
  if (!account) {
    return (
      <section className="shell bag-band sky" aria-labelledby="bag-title">
        <Image src="/islands/bag.webp" alt="" width={1280} height={1100} sizes="(min-width: 48rem) 22rem, 60vw" draggable={false} />
        <div>
          <h2 id="bag-title" className="section-title font-display">
            {t("خذ مكتبك معك")}
          </h2>
          <p>{t("أنت الآن تذاكر بلا حساب، وكل شيء محفوظ على هذا الجهاز وحده. أنشئ حسابًا، فينتقل إليه ما فعلته هنا وتجده على أي جهاز.")}</p>
          <div className="account-actions">
            <Link href="/signup" className="button button-sun">
              {t("أنشئ حسابًا")}
            </Link>
            <Link href="/login" className="button button-glass">
              {t("عندي حساب")}
            </Link>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="shell my-account" aria-labelledby="account-title">
      <div>
        <h2 id="account-title" className="font-display">
          {t("حسابك")}
        </h2>
        <p>
          <strong>
            <bdi>{account.name}</bdi>
          </strong>
          <br />
          <bdi dir="ltr">{account.email}</bdi>
        </p>
        {account.expired ? (
          <>
            <p className="account-error">{t("انتهت جلستك. سجّل الدخول من جديد ليُحفظ ما تفعله في حسابك.")}</p>
            <Link href="/login" className="button button-blue">
              {t("سجّل الدخول")}
            </Link>
          </>
        ) : (
          <>
            <p className="account-hint">
              {account.role === "student" ? t("ما تفعله هنا يُحفظ في حسابك أولًا بأول.") : t("هذا حساب ولي أمر، وما تحلّه هنا يبقى على هذا الجهاز.")}
            </p>
            <Leave />
          </>
        )}
      </div>
      {account.role === "student" && !account.expired && <Followers />}
    </section>
  );
}

function Leave() {
  const t = useT();
  const [message, setMessage] = useState("");
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, start] = useTransition();

  return (
    <>
      <div className="account-actions">
        <button type="button" className="button button-quiet" disabled={busy} onClick={() => start(async () => setMessage(t((await signOut()) ?? "")))}>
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
            start(async () => setMessage(t((await deleteAccount(password)) ?? "")));
          }}
        >
          <p>{t("يُحذف حسابك وخطتك ونتائجك نهائيًا، ولا يمكن استرجاعها.")}</p>
          <Field label={t("كلمة السر")} type="password" autoComplete="current-password" dir="ltr" value={password} onChange={setPassword} />
          <button type="submit" className="button button-danger" disabled={busy}>
            {t("احذف حسابي نهائيًا")}
          </button>
        </form>
      )}
      <p role="alert" className="account-error">
        {message}
      </p>
    </>
  );
}

function Followers() {
  const t = useT();
  const [list, setList] = useState<{ id: string; name: string }[] | null>(null);
  const [code, setCode] = useState<{ code: string; expires: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, start] = useTransition();

  useEffect(() => {
    let here = true;
    myFollowers().then(
      (found) => here && setList(found ?? []),
      () => here && setFailed(true),
    );
    return () => {
      here = false;
    };
  }, []);

  const run = (work: () => Promise<void>) =>
    start(async () => {
      try {
        setFailed(false);
        await work();
      } catch {
        setFailed(true);
      }
    });

  return (
    <div>
      <h2 className="font-display">{t("من يتابعك؟")}</h2>
      {list && list.length > 0 && (
        <ul className="followers">
          {list.map((item) => (
            <li key={item.id}>
              <bdi>{item.name}</bdi>
              <button type="button" className="text-link" disabled={busy} onClick={() => run(async () => setList((await removeFollower(item.id)) ?? []))}>
                {t("أوقف المتابعة")}
                <span className="sr-only">: {item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {code ? (
        <div className="follow-code" role="status">
          <p>{t("أعط هذا الرمز لولي أمرك، ليكتبه في حسابه:")}</p>
          <strong className="font-display" dir="ltr">
            {code.code.slice(0, 4)}-{code.code.slice(4)}
          </strong>
          <p className="account-hint">
            {t("يعمل مرة واحدة حتى {time}.", { time: formatDate(new Date(code.expires), t.lang, { weekday: "long", hour: "numeric", minute: "2-digit" }) })}
          </p>
        </div>
      ) : (
        <>
          <p>
            {list && list.length === 0 && `${t("لا أحد حتى الآن.")} `}
            {t("يرى ولي أمرك تقريرك الأسبوعي نفسه، ولا يرى إجاباتك. وتوقف المتابعة متى شئت.")}
          </p>
          <button type="button" className="button button-blue" disabled={busy} onClick={() => run(async () => setCode(await newFollowCode()))}>
            {t("أنشئ رمز متابعة")}
          </button>
        </>
      )}
      <p role="alert" className="account-error">
        {failed && t("لم نتمكن من الوصول إلى حسابك. حدّث الصفحة وحاول مرة أخرى.")}
      </p>
    </div>
  );
}
