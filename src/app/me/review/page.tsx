import type { Metadata } from "next";
import { Review } from "@/components/me/review";

export const metadata: Metadata = { title: "مراجعة أخطائك", robots: { index: false } };

export default function ReviewPage() {
  return <Review />;
}
