import type { Metadata } from "next";
import { LoginForm } from "@/components/account/forms";

export const metadata: Metadata = { title: "تسجيل الدخول", robots: { index: false } };

export default function Page() {
  return <LoginForm />;
}
