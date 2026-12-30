import { SiteFooter } from "@/components/site/chrome";
import "./skills.css";

export default function SkillsLayout({ children }: LayoutProps<"/[lang]/skills">) {
  return (
    <>
      {children}
      <SiteFooter compact />
    </>
  );
}
