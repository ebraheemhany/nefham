"use client";

import Link from "next/link";
import { usePath } from "@/i18n/client";

const links = [
  { href: "/admin", label: "نظرة عامة" },
  { href: "/admin/courses", label: "المناهج" },
  { href: "/admin/bookings", label: "طلبات الحجز" },
  { href: "/admin/teachers", label: "المعلّمون" },
  { href: "/admin/team", label: "الفريق" },
];

export function AdminNav() {
  const path = usePath();
  return (
    <nav aria-label="لوحة التحكم" className="admin-nav">
      <ul>
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} aria-current={(href === "/admin" ? path === href : path.startsWith(href)) ? "page" : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
