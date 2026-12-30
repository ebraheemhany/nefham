"use client";

import Link from "next/link";
import { useEffect } from "react";
import { keepInStep, useAccount } from "@/lib/account";
import { DESK, FAMILY } from "@/lib/site";

/** Runs once for the whole site: sends the student's work to their account as they do it. */
export function StudySync() {
  const id = useAccount()?.id;
  useEffect(() => (id ? keepInStep() : undefined), [id]);
  return null;
}

/** The way to one's own page: the desk, or the family page for a parent. */
export function OwnPageLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  const parent = useAccount()?.role === "parent";
  return (
    <Link href={parent ? FAMILY : DESK} className={className} onClick={onClick}>
      {parent ? "أبنائي" : "مكتبي"}
    </Link>
  );
}

/** Shown only to those who are signed out. */
export function SignInLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  const account = useAccount();
  if (account && !account.expired) return null;
  return (
    <Link href="/login" className={className} onClick={onClick}>
      تسجيل الدخول
    </Link>
  );
}
