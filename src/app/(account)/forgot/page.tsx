import type { Metadata } from "next";
import { ForgotForm } from "@/components/account/forms";

export const metadata: Metadata = { title: "كلمة سر جديدة", robots: { index: false } };

export default function Page() {
  return <ForgotForm />;
}
