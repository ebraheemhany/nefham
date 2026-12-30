import { notFound } from "next/navigation";

/** There is nothing to show at once here. */
export const instant = false;

/** Every address that no page answers, so that the visitor reads about it in their own language. */
export default function Missing() {
  notFound();
}
