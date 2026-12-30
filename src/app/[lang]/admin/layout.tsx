import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import "./admin.css";

export const metadata: Metadata = { title: { default: "لوحة التحكم", template: "%s | لوحة التحكم" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: LayoutProps<"/[lang]/admin">) {
  return (
    <div className="admin">
      <div className="admin-top sky">
        <div className="shell">
          {/* The open tab depends on the address, which a shared shell does not know. */}
          <Suspense fallback={<div className="admin-nav-wait" />}>
            <AdminNav />
          </Suspense>
        </div>
      </div>
      <main className="shell admin-main">{children}</main>
    </div>
  );
}
