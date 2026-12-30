"use client";

import { progressStore } from "./progress";
import { createStore } from "./store";
import { EMPTY_STUDY, mergeDocs, repairDoc, type StudyDoc } from "./study-doc";
import { studyStore } from "./study";

/**
 * Who is signed in on this browser, for labels and for keeping their data in step.
 * It proves nothing: the server checks the session cookie on every request.
 */
export type Account = { id: string; name: string; email: string; role: "student" | "parent"; expired?: boolean };
const accountStore = createStore<Account | null>("nfham:account", null, (saved) => {
  const { id, name, email, role, expired } = (saved ?? {}) as Partial<Account>;
  if (typeof id !== "string" || typeof name !== "string" || typeof email !== "string") return null;
  return { id, name, email, role: role === "parent" ? "parent" : "student", ...(expired ? { expired: true } : {}) };
});
export const useAccount = accountStore.useValue;

/* ---------- Talking to the account service ---------- */
const problems: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "البريد أو كلمة السر غير صحيحة.",
  INVALID_EMAIL: "اكتب بريدًا إلكترونيًا صحيحًا.",
  USER_ALREADY_EXISTS: "لهذا البريد حساب بالفعل. سجّل الدخول به.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "لهذا البريد حساب بالفعل. سجّل الدخول به.",
  PASSWORD_TOO_SHORT: "كلمة السر أقصر من 8 أحرف.",
  PASSWORD_TOO_LONG: "كلمة السر أطول من 128 حرفًا.",
  INVALID_PASSWORD: "كلمة السر غير صحيحة.",
  INVALID_TOKEN: "انتهت مدة هذا الرابط. اطلب رابطًا جديدًا.",
  ACCOUNTS_CLOSED: "الحسابات لم تبدأ بعد. تقدّمك محفوظ على هذا الجهاز.",
  MAIL_CLOSED: "لا نستطيع إرسال البريد الآن. حاول في وقت لاحق.",
};
type Reply<T> = { ok: true; data: T } | { ok: false; code: string; message: string };

export async function askAccounts<T = unknown>(path: string, body: Record<string, unknown> = {}): Promise<Reply<T>> {
  try {
    const response = await fetch(`/api/auth/${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json().catch(() => null);
    if (response.ok) return { ok: true, data: data as T };
    const code = typeof data?.code === "string" ? data.code : "";
    if (response.status === 429) return { ok: false, code: "SLOW", message: "محاولات كثيرة. انتظر دقائق ثم حاول مرة أخرى." };
    return { ok: false, code, message: problems[code] ?? "لم يكتمل الطلب. حاول مرة أخرى." };
  } catch {
    return { ok: false, code: "OFFLINE", message: "لا يوجد اتصال بالإنترنت. تحقّق منه ثم حاول مرة أخرى." };
  }
}

/* ---------- Keeping the server's copy in step ---------- */
const local = (): StudyDoc => ({ study: studyStore.read(), progress: progressStore.read() });
function keep({ study, progress }: StudyDoc) {
  studyStore.write(() => study, true);
  progressStore.write(() => progress, true);
}
const clearLocal = () => keep({ study: EMPTY_STUDY, progress: {} });

let busy: Promise<boolean> | null = null;
let changed = false;

/** Sends this browser's data and takes back the merged result. True when the server has everything. */
export async function sync(): Promise<boolean> {
  const account = accountStore.read();
  if (account?.role !== "student" || account.expired) return false;
  if (busy) {
    changed = true;
    return busy;
  }
  busy = (async () => {
    try {
      do {
        changed = false;
        const body = JSON.stringify(local());
        // The browser lets small requests finish after the page has closed.
        const response = await fetch("/api/study", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: body.length < 20_000 });
        // Someone else may have signed in or out while we waited.
        if (accountStore.read()?.id !== account.id) return false;
        if (response.status === 401) {
          accountStore.write((current) => current && { ...current, expired: true });
          return false;
        }
        if (!response.ok) return false;
        if (response.status === 200) keep(mergeDocs(local(), repairDoc(await response.json())));
      } while (changed);
      return true;
    } catch {
      // Offline. The next change, or coming back online, tries again.
      return false;
    }
  })();
  const done = await busy;
  busy = null;
  return done;
}

/** Runs for as long as the site is open. Returns the way to stop it. */
export function keepInStep() {
  let timer = 0;
  const soon = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(sync, 1500);
  };
  const now = () => {
    window.clearTimeout(timer);
    void sync();
  };
  const hidden = () => document.visibilityState === "hidden" && timer && now();
  const stops = [studyStore.watch(soon), progressStore.watch(soon)];
  window.addEventListener("online", now);
  document.addEventListener("visibilitychange", hidden);
  now();
  return () => {
    window.clearTimeout(timer);
    stops.forEach((stop) => stop());
    window.removeEventListener("online", now);
    document.removeEventListener("visibilitychange", hidden);
  };
}

/** After signing in or up. What was done here before signing in goes into the account. */
export async function signedIn({ id, name, email, role }: Account) {
  const before = accountStore.read();
  // The data left here belongs to another account: it is safe on the server, and not this person's.
  if (before && before.id !== id) clearLocal();
  accountStore.write(() => ({ id, name, email, role: role === "parent" ? "parent" : "student" }));
  await sync();
}

/** Saves what is left, then empties this browser for whoever uses it next. */
export async function signOut(): Promise<string | null> {
  const account = accountStore.read();
  if (account?.expired) return "انتهت جلستك. سجّل الدخول من جديد ليُحفظ آخر ما فعلته، ثم اخرج.";
  if (account?.role === "student" && !(await sync())) return "لم نتمكن من حفظ آخر ما فعلته. تحقّق من الاتصال ثم حاول مرة أخرى.";
  const reply = await askAccounts("sign-out");
  if (!reply.ok && reply.code === "OFFLINE") return reply.message;
  leave();
  return null;
}

export async function deleteAccount(password: string): Promise<string | null> {
  const reply = await askAccounts("delete-user", { password });
  if (!reply.ok) return reply.message;
  leave();
  return null;
}

function leave() {
  accountStore.write(() => null);
  clearLocal();
}
