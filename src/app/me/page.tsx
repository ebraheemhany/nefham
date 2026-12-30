import type { Metadata } from "next";
import { Desk } from "@/components/me/desk";

export const metadata: Metadata = {
  title: "مكتبي",
  description: "خطة أسبوعك، ودروس اليوم، ومراجعة أخطائك، وتقرير ترسله إلى ولي أمرك.",
};

export default function DeskPage() {
  return <Desk />;
}
