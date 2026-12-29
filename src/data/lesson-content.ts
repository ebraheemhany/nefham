/**
 * Everything a finished lesson needs: video, chapters, captions, exercises and notes.
 * To publish a lesson, add an entry here and point its line in outlines.ts at the key.
 */

export type FractionValue = [top: number, bottom: number];
/** One line of maths: fractions with signs between them. */
export type Equation = (FractionValue | "+" | "=")[];

export type Exercise = {
  /** Read aloud by screen readers instead of the drawn equation. */
  spoken: string;
  first: FractionValue;
  second: FractionValue;
  /** In eighths, because the disc has eight slices. */
  answer: number;
  hint: string;
  reason: string;
};

export type LessonContent = {
  video: {
    src: string;
    poster: string;
    /** Seconds. Known up front so the timeline works before the file loads. */
    duration: number;
    label: string;
  };
  chapters: { at: number; title: string }[];
  captions: { at: number; text: string }[];
  exercises: Exercise[];
  notes: {
    steps: { text: string; equation: Equation; spoken: string }[];
    /** The one thing to remember, shown in the teacher's handwriting. */
    rule: string;
  };
};

const fractions: LessonContent = {
  video: {
    src: "/lesson/fractions.mp4",
    poster: "/lesson/poster.webp",
    duration: 16,
    label: "فيديو يوضح جمع نصف وربع بقطع على طبقين",
  },
  chapters: [
    { at: 0, title: "المسألة" },
    { at: 4.6, title: "توحيد المقامات" },
    { at: 7.2, title: "الجمع" },
    { at: 9.7, title: "الناتج" },
  ],
  captions: [
    { at: 0, text: "نصف وربع. كم مجموعهما؟" },
    { at: 2.3, text: "حجم الجزأين مختلف، فلا نجمع الأعداد مباشرة." },
    { at: 4.6, text: "نقسم النصف إلى ربعين، فتتساوى الأجزاء." },
    { at: 7.2, text: "الآن كل الأجزاء أرباع، فنضمّها معًا." },
    { at: 9.7, text: "ربعان وربع: ثلاثة أرباع." },
  ],
  exercises: [
    {
      spoken: "نصف زائد ثُمن",
      first: [1, 2],
      second: [1, 8],
      answer: 5,
      hint: "كم ثُمنًا في النصف؟ ضعها أولًا، ثم أضف ثُمنًا.",
      reason: "النصف أربعة أثمان، ومعه ثُمن: خمسة أثمان.",
    },
    {
      spoken: "ربع زائد ثُمن",
      first: [1, 4],
      second: [1, 8],
      answer: 3,
      hint: "كم ثُمنًا في الربع؟ ضعها أولًا، ثم أضف ثُمنًا.",
      reason: "الربع ثُمنان، ومعهما ثُمن: ثلاثة أثمان.",
    },
    {
      spoken: "ثلاثة أرباع زائد ثُمن",
      first: [3, 4],
      second: [1, 8],
      answer: 7,
      hint: "في كل ربع ثُمنان. كم ثُمنًا في ثلاثة أرباع؟",
      reason: "ثلاثة أرباع هي ستة أثمان، ومعها ثُمن: سبعة أثمان.",
    },
  ],
  notes: {
    steps: [
      { text: "انظر إلى المقامين. مختلفان؟ لا تجمع بعد.", equation: [[1, 2], "+", [1, 4]], spoken: "نصف زائد ربع" },
      { text: "وحّد المقامين: النصف يساوي ربعين.", equation: [[2, 4], "+", [1, 4]], spoken: "ربعان زائد ربع" },
      { text: "اجمع البسطين، واترك المقام كما هو.", equation: [[2, 4], "+", [1, 4], "=", [3, 4]], spoken: "ربعان زائد ربع يساوي ثلاثة أرباع" },
    ],
    rule: "المقام لا يُجمع أبدًا",
  },
};

export const lessonContent = { fractions };
export type LessonKey = keyof typeof lessonContent;
