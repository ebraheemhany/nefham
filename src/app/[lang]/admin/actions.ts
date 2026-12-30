"use server";

import { updateTag } from "next/cache";
import { courseKey, findPlace, type CourseParams } from "@/lib/course";
import { keysOf, repairCourse, repairQuestion, sampleCourse, youtubeId, type CourseDoc, type LessonDoc, type RawQuestion } from "@/lib/course-doc";
import { currentUser, type User } from "@/lib/server/auth";
import { applicantStates, deleteApplicant, updateApplicant, type ApplicantState } from "@/lib/server/applicants";
import { bookingStates, deleteBooking, updateBooking, type BookingState } from "@/lib/server/bookings";
import { countryTag, courseTag } from "@/lib/server/content";
import { addQuestions, changeQuestion, deleteCourse, deleteQuestion, dropQuestions, liveAll, readCourse, readQuestions, sampleQuestions, setPublished, writeCourse, type StoredQuestion } from "@/lib/server/editing";
import { acceptInvite, claimPanel, currentStaff, makeInvite, removeStaff, team } from "@/lib/server/staff";

export type Failed = { ok: false; message: string };
type Reply<T = object> = ({ ok: true } & T) | Failed;
const no = (message: string): Failed => ({ ok: false, message });
const OUT = no("انتهت جلستك أو لم تعد من الفريق. سجّل الدخول من جديد.");
const STALE = no("حفظ زميل لك تعديلًا على هذه المادة بعد أن فتحتها. انسخ ما كتبته، ثم حدّث الصفحة.");

/** Checks the person and the place, then does the work. Nothing below runs for anyone else. */
async function edit<T>(params: CourseParams, work: (at: { path: string; user: User; place: NonNullable<ReturnType<typeof findPlace>> }) => Promise<Reply<T>>): Promise<Reply<T>> {
  const user = await currentStaff();
  if (!user) return OUT;
  const place = findPlace(params);
  if (!place) return no("هذه المادة غير موجودة.");
  return work({ path: courseKey({ country: place.country.id, grade: place.grade.slug, subject: place.subject.id }), user, place });
}
/** Every page that shows this subject is built again on its next visit. */
function refresh(path: string) {
  updateTag(courseTag(path));
  updateTag(countryTag(path.split("/")[0]));
}

/* ---------- Subjects ---------- */
export const saveCourse = async (params: CourseParams, doc: CourseDoc, version: number) =>
  edit<{ version: number; doc: CourseDoc }>(params, async ({ path, user }) => {
    const before = version > 0 ? await readCourse(path) : null;
    const sent = repairCourse(doc);
    const kept = new Set(keysOf(sent));
    const lost = before ? keysOf(before.doc).filter((key) => !kept.has(key)) : [];
    const good = repairCourse({ ...sent, gone: [...new Set([...(before?.doc.gone ?? []), ...sent.gone, ...lost])] });
    if (!(await writeCourse(path, good, version, user.name))) return STALE;
    await dropQuestions(path, lost);
    if (before?.published) refresh(path);
    return { ok: true, version: version + 1, doc: good };
  });

export const publishCourse = async (params: CourseParams, on: boolean) =>
  edit<{ version: number }>(params, async ({ path, user }) => {
    const stored = await readCourse(path);
    if (!stored) return no("احفظ المادة أولًا.");
    if (on && !stored.doc.units.some((unit) => unit.lessons.length > 0)) return no("أضف درسًا واحدًا على الأقل قبل النشر.");
    await setPublished(path, on, user.name);
    refresh(path);
    return { ok: true, version: stored.version + 1 };
  });

export const removeCourse = async (params: CourseParams) =>
  edit(params, async ({ path }) => {
    await deleteCourse(path);
    refresh(path);
    return { ok: true };
  });

/** The units of another subject, to start from: the team's version when there is one, otherwise the sample. */
export const courseToCopy = async (params: CourseParams) =>
  edit<{ doc: CourseDoc }>(params, async ({ path, place }) => ({ ok: true, doc: (await readCourse(path))?.doc ?? sampleCourse(place.subject.id, place.grade.level, place.country.terms) }));

/* ---------- One lesson ---------- */
export const saveLesson = async (params: CourseParams, key: string, change: Pick<LessonDoc, "title" | "youtube" | "notes" | "bank" | "content">, version: number) =>
  edit<{ version: number }>(params, async ({ path, user }) => {
    if (change.youtube && !youtubeId(change.youtube)) return no("رابط يوتيوب غير صحيح. انسخه من شريط العنوان أو من زر المشاركة.");
    if (!change.title.trim()) return no("اكتب عنوان الدرس.");
    const stored = await readCourse(path);
    if (!stored || stored.version !== version) return STALE;
    const doc = repairCourse({ ...stored.doc, units: stored.doc.units.map((unit) => ({ ...unit, lessons: unit.lessons.map((lesson) => (lesson.key === key ? { ...lesson, title: change.title, youtube: change.youtube, notes: change.notes, bank: change.bank, content: change.content } : lesson)) })) });
    if (!(await writeCourse(path, doc, version, user.name))) return STALE;
    if (stored.published) refresh(path);
    return { ok: true, version: version + 1 };
  });

type Questions = { questions: StoredQuestion[] };
/** Runs a change to a lesson's questions, and answers with the list as it now stands. */
const withQuestions = (params: CourseParams, lesson: string, work: (at: { path: string; user: User; subject: Parameters<typeof sampleQuestions>[0] }) => Promise<Failed | void>) =>
  edit<Questions>(params, async ({ path, user, place }) => {
    const stored = await readCourse(path);
    if (!stored?.doc.units.some((unit) => unit.lessons.some((item) => item.key === lesson))) return no("هذا الدرس غير موجود. ربما حذفه زميل لك.");
    const failed = await work({ path, user, subject: place.subject.id });
    if (failed) return failed;
    if (stored.published) refresh(path);
    return { ok: true, questions: await readQuestions(path, lesson) };
  });

export const saveQuestion = async (params: CourseParams, lesson: string, id: string | null, raw: RawQuestion, live: boolean) =>
  withQuestions(params, lesson, async ({ path, user }) => {
    const question = repairQuestion(raw);
    if (!question) return no("اكتب السؤال وإجابتين مختلفتين على الأقل.");
    if (id === null) await addQuestions(path, lesson, [question], live, user.name);
    else if (!(await changeQuestion(path, id, question, live, user.name))) return no("حذف زميل لك هذا السؤال.");
  });

export const importQuestions = async (params: CourseParams, lesson: string, raws: RawQuestion[], live: boolean) =>
  withQuestions(params, lesson, async ({ path, user }) => {
    const questions = (Array.isArray(raws) ? raws : []).slice(0, 200).map(repairQuestion).filter((item) => item !== null);
    if (questions.length === 0) return no("لا يوجد سؤال مكتمل فيما لصقته.");
    await addQuestions(path, lesson, questions, live, user.name);
  });

/** Copies the lesson's sample questions as drafts, to be corrected one by one. */
export const reviewSamples = async (params: CourseParams, lesson: string, bank: string | null) =>
  withQuestions(params, lesson, async ({ path, user, subject }) => {
    const questions = sampleQuestions(subject, bank);
    if (questions.length === 0) return no("لا توجد أسئلة تجريبية مكتوبة لهذا الدرس.");
    await addQuestions(path, lesson, questions, false, user.name);
  });

export const publishAllQuestions = async (params: CourseParams, lesson: string) =>
  withQuestions(params, lesson, async ({ path, user }) => {
    await liveAll(path, lesson, user.name);
  });

export const removeQuestion = async (params: CourseParams, lesson: string, id: string) =>
  withQuestions(params, lesson, async ({ path }) => {
    await deleteQuestion(path, id);
  });

/* ---------- Bookings ---------- */
export async function saveBooking(code: string, status: BookingState, note: string): Promise<Reply> {
  const user = await currentStaff();
  if (!user) return OUT;
  if (!bookingStates.includes(status) || typeof note !== "string") return no("لم يكتمل الحفظ.");
  return (await updateBooking(code, status, note, user.name)) ? { ok: true } : no("حُذف هذا الطلب.");
}
export async function removeBooking(code: string): Promise<Reply> {
  if (!(await currentStaff())) return OUT;
  await deleteBooking(code);
  return { ok: true };
}

/* ---------- People who want to teach ---------- */
export async function saveApplicant(code: string, status: ApplicantState, note: string): Promise<Reply> {
  const user = await currentStaff();
  if (!user) return OUT;
  if (!applicantStates.includes(status) || typeof note !== "string") return no("لم يكتمل الحفظ.");
  return (await updateApplicant(String(code), status, note, user.name)) ? { ok: true } : no("حُذف هذا الطلب.");
}
export async function removeApplicant(code: string): Promise<Reply> {
  if (!(await currentStaff())) return OUT;
  await deleteApplicant(String(code));
  return { ok: true };
}

/* ---------- Team ---------- */
export async function invite(): Promise<Reply<{ code: string }>> {
  const user = await currentStaff();
  return user ? { ok: true, code: await makeInvite(user) } : OUT;
}
export async function removeMember(id: string): Promise<Reply<{ members: Awaited<ReturnType<typeof team>> }>> {
  if (!(await currentStaff())) return OUT;
  if (!(await removeStaff(String(id)))) return no("لا يمكن حذف آخر عضو في الفريق.");
  return { ok: true, members: await team() };
}
export async function join(code: string): Promise<Reply> {
  const user = await currentUser();
  if (!user) return no("سجّل الدخول أولًا.");
  return (await acceptInvite(user, String(code))) ? { ok: true } : no("انتهت مدة هذا الرابط أو استُعمل من قبل. اطلب رابطًا جديدًا.");
}
export async function claim(): Promise<Reply> {
  const user = await currentUser();
  return user && (await claimPanel(user)) ? { ok: true } : no("للوحة مسؤول بالفعل. اطلب منه رابط دعوة.");
}
