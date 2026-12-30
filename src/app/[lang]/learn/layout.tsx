import { Words } from "@/i18n/server";
import { SiteFooter } from "@/components/site/chrome";
import "./learn.css";

export default function LearnLayout({ children }: LayoutProps<"/[lang]/learn">) {
  return (
    <>
      <Words of={["learn"]}>{children}</Words>
      <SiteFooter compact />
    </>
  );
}
