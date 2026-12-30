import { Words } from "@/i18n/server";
import { SiteFooter } from "@/components/site/chrome";
import "@/app/account.css";

export default function AccountLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <>
      <Words of={["account"]}>{children}</Words>
      <SiteFooter compact />
    </>
  );
}
