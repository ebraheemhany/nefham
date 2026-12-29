import { SiteFooter } from "@/components/site/chrome";
import "./learn.css";

export default function LearnLayout({ children }: LayoutProps<"/learn">) {
  return (
    <>
      {children}
      <SiteFooter compact />
    </>
  );
}
