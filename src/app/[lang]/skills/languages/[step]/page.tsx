import { getT, inAllLanguages, Words } from "@/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Conversation } from "@/components/skills/conversation";
import { findStep, stepsOf } from "@/data/skills/phrases";
import "@/app/quiz.css";

type Props = PageProps<"/[lang]/skills/languages/[step]">;

// Built ahead of time and whole, with a real 404 for wrong addresses, like the lesson pages.
export const instant = false;
export const ensureStatic = "navigation";
export const generateStaticParams = () => stepsOf().map((step) => ({ step }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getT();
  const found = findStep((await params).step);
  if (!found) return {};
  return {
    title: t("{situation} ب{language}", { situation: t(found.situation.name), language: t(found.language.name) }),
    description: `${found.list.map((phrase) => phrase.text).join(" ")}`,
    alternates: inAllLanguages(t.lang, `/skills/languages/${found.language.id}-${found.situation.id}`),
  };
}

export default async function StepPage({ params }: Props) {
  const found = findStep((await params).step);
  if (!found) notFound();
  return (
    <Words of={["quiz", "steps", "skills"]}>
      <Conversation language={found.language.id} situation={found.situation.id} />
    </Words>
  );
}
