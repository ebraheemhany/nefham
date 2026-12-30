"use client";

import { isLang, type Lang } from "@/i18n/config";
import { createStore } from "@/lib/store";

export type Entry = { what: string; where: string; when: string; points: string };
export type Cv = {
  /** Empty until chosen: the CV starts in the language of the page. */
  lang: Lang | "";
  accent: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  city: string;
  link: string;
  about: string;
  education: Entry[];
  experience: Entry[];
  skills: string;
  languages: string;
};
export const accents = ["#0b63c4", "#0f7f56", "#b3261e", "#33405a"];
export const newEntry = (): Entry => ({ what: "", where: "", when: "", points: "" });
export const EMPTY_CV: Cv = { lang: "", accent: accents[0], name: "", title: "", email: "", phone: "", city: "", link: "", about: "", education: [newEntry()], experience: [newEntry()], skills: "", languages: "" };

/** An invented person, to show what a full page looks like. */
export const EXAMPLE: Record<Lang, Cv> = {
  ar: {
    lang: "ar", accent: accents[0], name: "سلمى مثال", title: "طالبة ثانوي تبحث عن تدريب صيفي في التصميم", email: "salma@example.com", phone: "", city: "القاهرة، مصر", link: "",
    about: "أصمّم ملصقات وعروضًا لأنشطة مدرستي منذ عامين. أتعلّم بسرعة، وأحب أن أفهم الفكرة قبل أن أرسمها. أبحث عن تدريب أعمل فيه مع فريق.",
    education: [{ what: "الثانوية العامة، القسم العلمي", where: "مدرسة المثال الثانوية", when: "2024 إلى الآن", points: "" }],
    experience: [
      { what: "مصمّمة في مجلة المدرسة", where: "مدرسة المثال الثانوية", when: "2025", points: "صمّمت 6 أعداد في عام دراسي واحد.\nدرّبت 3 زميلات على برنامج التصميم." },
      { what: "متطوعة في معرض الكتاب", where: "مكتبة الحي", when: "صيف 2025", points: "استقبلت الزوار ونظّمت ركن الأطفال مدة أسبوعين." },
    ],
    skills: "تصميم الملصقات، تنظيم الوقت، العمل ضمن فريق، إعداد العروض", languages: "العربية: اللغة الأم، الإنجليزية: جيد جدًا",
  },
  en: {
    lang: "en", accent: accents[0], name: "Salma Example", title: "High school student looking for a summer design internship", email: "salma@example.com", phone: "", city: "Cairo, Egypt", link: "",
    about: "I have designed posters and slides for my school's activities for two years. I learn fast and like to understand an idea before I draw it. I am looking for an internship where I can work with a team.",
    education: [{ what: "Secondary school, science", where: "Example Secondary School", when: "2024 to now", points: "" }],
    experience: [
      { what: "Designer, school magazine", where: "Example Secondary School", when: "2025", points: "Designed 6 issues in one school year.\nTaught 3 classmates to use the design software." },
      { what: "Volunteer, book fair", where: "Neighbourhood library", when: "Summer 2025", points: "Welcomed visitors and ran the children's corner for two weeks." },
    ],
    skills: "Poster design, Planning, Teamwork, Presentations", languages: "Arabic: native, English: very good",
  },
  fr: {
    lang: "fr", accent: accents[0], name: "Salma Exemple", title: "Lycéenne à la recherche d'un stage d'été en design", email: "salma@example.com", phone: "", city: "Le Caire, Égypte", link: "",
    about: "Depuis deux ans, je crée les affiches et les présentations des activités de mon lycée. J'apprends vite et j'aime comprendre une idée avant de la dessiner. Je cherche un stage où travailler en équipe.",
    education: [{ what: "Lycée, filière scientifique", where: "Lycée Exemple", when: "2024 à aujourd'hui", points: "" }],
    experience: [
      { what: "Graphiste du journal du lycée", where: "Lycée Exemple", when: "2025", points: "Mise en page de 6 numéros en une année scolaire.\nFormation de 3 camarades au logiciel de design." },
      { what: "Bénévole au salon du livre", where: "Bibliothèque de quartier", when: "Été 2025", points: "Accueil des visiteurs et animation du coin enfants pendant deux semaines." },
    ],
    skills: "Création d'affiches, Organisation, Travail en équipe, Présentations", languages: "Arabe : langue maternelle, Anglais : très bien",
  },
  de: {
    lang: "de", accent: accents[0], name: "Salma Beispiel", title: "Schülerin sucht Sommerpraktikum im Bereich Design", email: "salma@example.com", phone: "", city: "Kairo, Ägypten", link: "",
    about: "Seit zwei Jahren gestalte ich Plakate und Präsentationen für Veranstaltungen meiner Schule. Ich lerne schnell und möchte eine Idee verstehen, bevor ich sie zeichne. Ich suche ein Praktikum, in dem ich im Team arbeiten kann.",
    education: [{ what: "Oberstufe, naturwissenschaftlicher Zweig", where: "Beispiel-Gymnasium", when: "2024 bis heute", points: "" }],
    experience: [
      { what: "Gestalterin der Schülerzeitung", where: "Beispiel-Gymnasium", when: "2025", points: "6 Ausgaben in einem Schuljahr gestaltet.\n3 Mitschülerinnen in das Designprogramm eingearbeitet." },
      { what: "Freiwillige Helferin auf der Buchmesse", where: "Stadtteilbibliothek", when: "Sommer 2025", points: "Zwei Wochen lang Besucher empfangen und die Kinderecke betreut." },
    ],
    skills: "Plakatgestaltung, Organisation, Teamarbeit, Präsentationen", languages: "Arabisch: Muttersprache, Englisch: sehr gut",
  },
};

const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");
const entries = (value: unknown) => {
  const list = (Array.isArray(value) ? value : []).slice(0, 8).map((item) => ({ what: text(item?.what, 120), where: text(item?.where, 120), when: text(item?.when, 60), points: text(item?.points, 800) }));
  return list.length > 0 ? list : [newEntry()];
};
/** Kept in this browser only: a CV holds a person's address book entry. */
export const cvStore = createStore<Cv>("nfham:cv", EMPTY_CV, (saved) => {
  const from = (saved ?? {}) as Record<string, unknown>;
  return {
    lang: isLang(from.lang) ? from.lang : "",
    accent: accents.includes(String(from.accent)) ? String(from.accent) : accents[0],
    name: text(from.name, 80), title: text(from.title, 120), email: text(from.email, 120), phone: text(from.phone, 40), city: text(from.city, 80), link: text(from.link, 160), about: text(from.about, 900),
    education: entries(from.education), experience: entries(from.experience), skills: text(from.skills, 600), languages: text(from.languages, 300),
  };
});

export const listOf = (words: string) => words.split(/[،,\n]+/).map((word) => word.trim()).filter(Boolean);
export const filled = (entry: Entry) => Boolean(entry.what.trim() || entry.where.trim() || entry.points.trim());

/** What would make this CV better, the most important first. */
export function advice(cv: Cv, tooLong: boolean): string[] {
  const jobs = cv.experience.filter(filled);
  const points = jobs.flatMap((job) => job.points.split("\n")).filter((line) => line.trim());
  const skills = listOf(cv.skills);
  return [
    tooLong && "تجاوزت سيرتك صفحة واحدة. احذف الأقدم أو اختصر النقاط.",
    !cv.name.trim() && "اكتب اسمك كاملًا كما تحب أن يناديك به أصحاب العمل.",
    !cv.title.trim() && "أضف تحت اسمك سطرًا يقول من أنت وعمّ تبحث.",
    !cv.email.trim() && !cv.phone.trim() && "أضف بريدًا أو رقمًا، وإلا فلن يستطيعوا الرد عليك.",
    cv.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cv.email.trim()) && "راجع البريد الإلكتروني، فيه خطأ.",
    cv.about.trim().length < 60 && "اكتب سطرين أو ثلاثة عن نفسك: ماذا تجيد؟ وماذا تريد؟",
    cv.about.length > 420 && "النبذة طويلة. من يقرأ يمرّ عليها في ثوانٍ، فاكتفِ بثلاثة أسطر.",
    !cv.education.some(filled) && "أضف مدرستك أو جامعتك.",
    jobs.length === 0 && "لا خبرة بعد؟ اكتب نشاطًا في المدرسة، أو عملًا تطوعيًا، أو مشروعًا صنعته بنفسك.",
    jobs.length > 0 && points.length === 0 && "اكتب تحت كل خبرة ما أنجزته فيها، نقطة في كل سطر.",
    points.length > 0 && !points.some((line) => /[0-9٠-٩]/.test(line)) && "أضف رقمًا إلى إنجاز واحد على الأقل: كم؟ وكم مرة؟ وفي كم يوم؟",
    skills.length === 0 && "أضف 4 إلى 8 مهارات تستطيع أن تتحدث عنها في المقابلة.",
    skills.length > 10 && "المهارات كثيرة. أبقِ ما يناسب الوظيفة التي تريدها.",
    !cv.languages.trim() && "أضف اللغات التي تتكلمها ومستواك في كل منها.",
  ].filter((line): line is string => typeof line === "string");
}
