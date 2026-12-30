"use server";

import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/server/auth";
import { followersOf, makeCode, redeemCode, unfollow, type Follower } from "@/lib/server/family";

const student = async () => {
  const user = await currentUser();
  return user?.role === "student" ? user : null;
};

/** For the student: a code to hand to a parent. Null when they are no longer signed in. */
export async function newFollowCode() {
  const user = await student();
  return user && makeCode(user.id);
}

export async function myFollowers(): Promise<Follower[] | null> {
  const user = await student();
  return user && followersOf(user.id);
}

export async function removeFollower(parentId: string) {
  const user = await student();
  if (user && typeof parentId === "string") await unfollow(parentId, user.id);
  return user && followersOf(user.id);
}

export type AddState = { message: string; added: boolean };
/** For the parent: adds the student whose code this is. */
export async function addChild(_: AddState, form: FormData): Promise<AddState> {
  const user = await currentUser();
  if (user?.role !== "parent") return { added: false, message: "سجّل الدخول بحساب ولي أمر أولًا." };
  const outcome = await redeemCode(user.id, String(form.get("code") ?? "").slice(0, 40));
  if (outcome === "slow") return { added: false, message: "محاولات كثيرة. انتظر ربع ساعة ثم حاول مرة أخرى." };
  if (outcome === "wrong") return { added: false, message: "الرمز غير صحيح أو انتهت مدته. اطلب من ابنك رمزًا جديدًا." };
  revalidatePath("/[lang]/family", "page");
  return { added: true, message: "أُضيف الحساب، وتقريره ظاهر في هذه الصفحة." };
}

export async function stopFollowing(form: FormData) {
  const user = await currentUser();
  if (user?.role === "parent") await unfollow(user.id, String(form.get("child") ?? ""));
  revalidatePath("/[lang]/family", "page");
}
