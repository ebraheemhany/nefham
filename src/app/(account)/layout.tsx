import { SiteFooter } from "@/components/site/chrome";
import "@/app/account.css";

export default function AccountLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {children}
      <SiteFooter compact />
    </>
  );
}
