import type { Metadata } from "next";
import { Booking } from "@/components/book/booking";
import { SiteFooter } from "@/components/site/chrome";
import "./book.css";

export const metadata: Metadata = {
  title: "احجز حصة مع معلّم",
  description: "اختر المادة والدرس واليوم والساعة، ويشرح لك معلّم في حصة مباشرة. مناهج مصر والسعودية والإمارات وقطر والكويت وSAT وIGCSE.",
};

export default function BookPage() {
  return <Booking footer={<SiteFooter compact />} />;
}
