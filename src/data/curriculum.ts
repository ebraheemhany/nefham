/**
 * Countries, grades and subjects shown in the home page picker.
 * Subject names follow each country's own textbooks. The sample lessons are
 * placeholders: the content team should confirm both before launch.
 */

export type CountryId = "eg" | "sa" | "ae" | "qa" | "kw" | "intl";
export type Level = "early" | "primary" | "middle" | "secondary" | "sat" | "igcse";

export type SubjectArt =
  | "arabic"
  | "math"
  | "science"
  | "english"
  | "social"
  | "islamic"
  | "physics"
  | "chemistry"
  | "biology"
  | "digital";

export type Subject = {
  id: SubjectArt;
  name: string;
  /** One lesson from this subject at this level. */
  sample: string;
};

export type Grade = {
  /** Used in addresses, e.g. /learn/eg/6/math. Counts straight through the stages. */
  slug: string;
  /** What the ring shows. */
  mark: string;
  /** Full name, e.g. "الصف السادس الابتدائي". */
  name: string;
  level: Level;
  /** Set on the first grade of each stage. */
  stage?: string;
  subjects: Subject[];
};

export type Country = {
  id: CountryId;
  label: string;
  /** Terms in the school year. 1 means the subject is not split into terms. */
  terms: 1 | 2 | 3;
  grades: Grade[];
};

const ordinals = [
  "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس",
  "السابع", "الثامن", "التاسع", "العاشر", "الحادي عشر", "الثاني عشر",
];

const samples: Record<SubjectArt, Partial<Record<Level, string>>> = {
  arabic: {
    early: "المدّ بالألف والواو والياء",
    primary: "التاء المربوطة والتاء المفتوحة",
    middle: "الفاعل ونائب الفاعل",
    secondary: "التشبيه وأركانه",
  },
  math: {
    early: "الجمع حتى 100",
    primary: "جمع الكسور",
    middle: "حل المعادلات",
    secondary: "مشتقة الدالة",
    sat: "Linear Equations",
    igcse: "Quadratic Equations",
  },
  science: {
    early: "أجزاء النبات",
    primary: "دورة الماء في الطبيعة",
    middle: "لماذا تطفو الأجسام؟",
    secondary: "الطاقة وتحوّلاتها",
  },
  english: {
    early: "Letters and Sounds",
    primary: "Present Simple",
    middle: "Past Simple or Present Perfect?",
    secondary: "Conditional Sentences",
    sat: "Words in Context",
    igcse: "Writing a Summary",
  },
  social: {
    early: "خريطة مدرستي",
    primary: "قراءة الخريطة",
    middle: "تضاريس الوطن العربي",
  },
  islamic: {
    early: "أركان الإسلام",
    primary: "صفة الوضوء",
    middle: "أحكام النون الساكنة",
  },
  physics: { secondary: "قوانين نيوتن للحركة", igcse: "Speed and Acceleration" },
  chemistry: { secondary: "الروابط الكيميائية", igcse: "The Mole" },
  biology: { secondary: "انقسام الخلية", igcse: "Cell Structure" },
  digital: { primary: "أول برنامج لي", middle: "الخوارزميات" },
};

type Names = Partial<Record<SubjectArt, string>>;

const subjects = (level: Level, names: Names): Subject[] =>
  Object.entries(names).map(([id, name]) => ({
    id: id as SubjectArt,
    name,
    sample: samples[id as SubjectArt][level] ?? "",
  }));

type StagePlan = {
  stage: string;
  count: number;
  /** Adjective added to the grade name, when the country numbers grades per stage. */
  suffix?: string;
  plan: (n: number) => { level: Level; names: Names };
};

function buildGrades(stages: StagePlan[]): Grade[] {
  let total = 0;
  return stages.flatMap(({ stage, count, suffix, plan }) =>
    Array.from({ length: count }, (_, i) => {
      total += 1;
      const n = suffix ? i + 1 : total;
      const { level, names } = plan(i + 1);
      return {
        slug: String(total),
        mark: String(n),
        name: `الصف ${ordinals[n - 1]}${suffix ? ` ${suffix}` : ""}`,
        level,
        stage: i === 0 ? stage : undefined,
        subjects: subjects(level, names),
      };
    }),
  );
}

const core: Names = {
  arabic: "اللغة العربية",
  math: "الرياضيات",
  science: "العلوم",
  english: "اللغة الإنجليزية",
};
const sciences: Names = {
  physics: "الفيزياء",
  chemistry: "الكيمياء",
  biology: "الأحياء",
};
const secondaryCore: Names = {
  arabic: "اللغة العربية",
  math: "الرياضيات",
  english: "اللغة الإنجليزية",
};

const younger = (n: number, upTo = 3): Level => (n <= upTo ? "early" : "primary");

/** UAE, Qatar and Kuwait number grades 1 to 12 straight through. */
const gulf = (
  [first, second, third]: [string, string, string],
  [a, b, c]: [number, number, number],
  extra: Names,
) =>
  buildGrades([
    { stage: first, count: a, plan: (n) => ({ level: younger(n), names: { ...core, ...extra } }) },
    { stage: second, count: b, plan: () => ({ level: "middle", names: { ...core, ...extra } }) },
    { stage: third, count: c, plan: () => ({ level: "secondary", names: { ...secondaryCore, ...sciences } }) },
  ]);

export const countries: Country[] = [
  {
    id: "eg",
    label: "مصر",
    terms: 2,
    grades: buildGrades([
      {
        stage: "ابتدائي",
        count: 6,
        suffix: "الابتدائي",
        plan: (n) => ({
          level: younger(n),
          names: n <= 3 ? { ...core, science: "اكتشف" } : { ...core, social: "الدراسات الاجتماعية" },
        }),
      },
      {
        stage: "إعدادي",
        count: 3,
        suffix: "الإعدادي",
        plan: () => ({ level: "middle", names: { ...core, social: "الدراسات الاجتماعية" } }),
      },
      {
        stage: "ثانوي",
        count: 3,
        suffix: "الثانوي",
        plan: (n) => ({
          level: "secondary",
          names:
            n === 1
              ? { ...secondaryCore, science: "العلوم المتكاملة" }
              : { ...secondaryCore, ...sciences },
        }),
      },
    ]),
  },
  {
    id: "sa",
    label: "السعودية",
    terms: 2,
    grades: buildGrades([
      {
        stage: "ابتدائي",
        count: 6,
        suffix: "الابتدائي",
        plan: (n) => ({
          level: younger(n),
          names: {
            ...core,
            arabic: "لغتي",
            islamic: "الدراسات الإسلامية",
            ...(n > 3 && { digital: "المهارات الرقمية" }),
          },
        }),
      },
      {
        stage: "متوسط",
        count: 3,
        suffix: "المتوسط",
        plan: () => ({
          level: "middle",
          names: { ...core, arabic: "لغتي", islamic: "الدراسات الإسلامية", digital: "المهارات الرقمية" },
        }),
      },
      {
        stage: "ثانوي",
        count: 3,
        suffix: "الثانوي",
        plan: () => ({
          level: "secondary",
          names: { ...secondaryCore, arabic: "الكفايات اللغوية", ...sciences },
        }),
      },
    ]),
  },
  {
    id: "ae",
    label: "الإمارات",
    terms: 3,
    grades: gulf(["الحلقة الأولى", "الحلقة الثانية", "الحلقة الثالثة"], [4, 4, 4], {
      islamic: "التربية الإسلامية",
      social: "الدراسات الاجتماعية",
    }),
  },
  {
    id: "qa",
    label: "قطر",
    terms: 2,
    grades: gulf(["ابتدائي", "إعدادي", "ثانوي"], [6, 3, 3], {
      islamic: "التربية الإسلامية",
      social: "العلوم الاجتماعية",
    }),
  },
  {
    id: "kw",
    label: "الكويت",
    terms: 2,
    grades: gulf(["ابتدائي", "متوسط", "ثانوي"], [5, 4, 3], {
      islamic: "التربية الإسلامية",
      social: "الاجتماعيات",
    }),
  },
  {
    id: "intl",
    label: "دولي",
    terms: 1,
    grades: [
      {
        slug: "sat",
        mark: "SAT",
        name: "اختبار SAT",
        level: "sat",
        subjects: subjects("sat", { math: "Math", english: "Reading and Writing" }),
      },
      {
        slug: "igcse",
        mark: "IGCSE",
        name: "شهادة IGCSE",
        level: "igcse",
        subjects: subjects("igcse", {
          math: "Mathematics",
          physics: "Physics",
          chemistry: "Chemistry",
          biology: "Biology",
          english: "English",
        }),
      },
    ],
  },
];
