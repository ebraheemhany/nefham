import { CurriculumProvider } from "@/components/home/curriculum-context";
import { ExamBand } from "@/components/home/exam-band";
import { Hero } from "@/components/home/hero";
import { LessonDemo } from "@/components/home/lesson-demo";
import { Picker } from "@/components/home/picker";
import { Skills } from "@/components/home/skills";
import { Teachers } from "@/components/home/teachers";
import { Tutor } from "@/components/home/tutor";
import { SiteFooter } from "@/components/site/chrome";
import { getLang, inAllLanguages, Words } from "@/i18n/server";
import type { Metadata } from "next";

export const generateMetadata = async (): Promise<Metadata> => ({ alternates: inAllLanguages(await getLang(), "/") });

export default function Home() {
  return (
    <>
      <main>
        <Words of={["school", "home", "demo"]}>
          <Hero />
          <CurriculumProvider>
            <Picker />
            <LessonDemo />
            <ExamBand />
            <Tutor />
          </CurriculumProvider>
        </Words>
        <Skills />
        <Teachers />
      </main>
      <SiteFooter />
    </>
  );
}
