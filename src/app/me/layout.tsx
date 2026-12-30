import { SiteFooter } from "@/components/site/chrome";
import "@/app/account.css";
import "@/app/quiz.css";
import "./me.css";

export default function DeskLayout({ children }: LayoutProps<"/me">) {
  return (
    <>
      {children}
      <SiteFooter compact />
    </>
  );
}
