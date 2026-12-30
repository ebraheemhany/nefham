import type { Lang } from "@/i18n/config";

/** What the team calls a language, and how it opens a message in it. */
export const languageNames: Record<Lang, string> = { ar: "العربية", en: "الإنجليزية", fr: "الفرنسية", de: "الألمانية" };
/** For people who had the site in another language. The Arabic messages say more, and stay where they are used. */
export const greetings: Record<Exclude<Lang, "ar">, (name: string, code: string) => string> = {
  en: (name, code) => `Hello ${name}, this is the Nafham team. We received your request ${code}.`,
  fr: (name, code) => `Bonjour ${name}, ici l'équipe Nafham. Nous avons bien reçu votre demande ${code}.`,
  de: (name, code) => `Hallo ${name}, hier ist das Team von Nafham. Wir haben Ihre Anfrage ${code} erhalten.`,
};
