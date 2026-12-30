import type { Metadata } from "next";
import { SignupForm } from "@/components/account/forms";

export const metadata: Metadata = { title: "حساب جديد", robots: { index: false } };

export default function Page() {
  return <SignupForm />;
}
