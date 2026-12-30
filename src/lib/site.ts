export const site = {
  name: "نفهم",
  tagline: "تعلّم على قدر ما تحتاج: منهجك، ومعلّمك، ومهاراتك.",
  description:
    "فيديوهات تشرح مناهج مصر والسعودية والإمارات وقطر والكويت وSAT وIGCSE، ودروس مباشرة مع معلّم، وكورسات في المهارات الحياتية.",
} as const;

/** Where links go until the page behind them exists. Search for SOON to find them all. */
export const SOON = "/soon";

/** The booking page, opened on a lesson when the visitor came from one. */
export const BOOK = "/book";
export const bookPath = (country: string, grade: string, subject: string, lesson?: string) =>
  `${BOOK}?${new URLSearchParams({ country, grade, subject, ...(lesson ? { lesson } : {}) })}`;

export const subjectPath = (country: string, grade: string, subject: string) => `/learn/${country}/${grade}/${subject}`;

/** Without a lesson, the exam covers whatever the student picks there. */
export const examPath = (country: string, grade: string, subject: string, lesson?: string) =>
  `${subjectPath(country, grade, subject)}/exam${lesson ? `?lesson=${lesson}` : ""}`;

/** Life skills. Each finished step is remembered under its address, beside the school lessons. */
export const SKILLS = { programming: "/skills/programming", languages: "/skills/languages", cv: "/skills/cv" } as const;
export const TEACH = "/teach";

/** The student's desk: plan, mistakes and report. */
export const DESK = "/me";

/** What a parent sees instead: the students they follow. */
export const FAMILY = "/family";

export const navLinks = [
  { href: "/#curriculum", label: "المناهج" },
  { href: "/#lesson", label: "جرّب درسًا" },
  { href: "/#exams", label: "الاختبارات" },
  { href: "/#tutor", label: "دروس مع معلّم" },
  { href: "/#skills", label: "المهارات" },
  { href: "/#teachers", label: "للمعلّمين" },
] as const;

export const socialLinks = [
  {
    href: "https://www.youtube.com/@nafham",
    label: "يوتيوب",
    icon: "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.2V8.8l6 3.2z",
  },
  {
    href: "https://www.instagram.com/nafhameducation/",
    label: "إنستغرام",
    icon: "M7.5 1.5h9a6 6 0 0 1 6 6v9a6 6 0 0 1-6 6h-9a6 6 0 0 1-6-6v-9a6 6 0 0 1 6-6zm0 2.2a3.8 3.8 0 0 0-3.8 3.8v9a3.8 3.8 0 0 0 3.8 3.8h9a3.8 3.8 0 0 0 3.8-3.8v-9a3.8 3.8 0 0 0-3.8-3.8zM12 6.7a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6zm0 2.2a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2zm5.6-3.9a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6z",
  },
  {
    href: "https://www.linkedin.com/company/nafhambytyro/",
    label: "لينكدإن",
    icon: "M5.3 7.9H1.4V22h3.9zM3.4 1.9a2.3 2.3 0 1 0 0 4.5 2.3 2.3 0 0 0 0-4.5zM22.6 13.9c0-3.8-2-6.3-5.2-6.3a4.5 4.5 0 0 0-4 2.2V7.9H9.6V22h3.9v-7.4c0-2 .8-3.4 2.5-3.4s2.6 1.3 2.6 3.5V22h4z",
  },
] as const;
