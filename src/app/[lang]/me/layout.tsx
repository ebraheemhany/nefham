import { Words } from "@/i18n/server";
import { SiteFooter } from "@/components/site/chrome";
import "@/app/account.css";
import "@/app/quiz.css";
import "./me.css";

export default function DeskLayout({ children }: LayoutProps<"/[lang]/me">) {
  return (
    <>
      <Words of={["me"]}>{children}</Words>
      <SiteFooter compact />
    </>
  );
}
