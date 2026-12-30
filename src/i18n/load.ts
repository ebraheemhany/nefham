import type { Lang } from "./config";
import { arabic, createT, type T, type Words } from "./t";
import type { LoadedPart } from "./words";

const loading = new Map<string, Promise<T>>();

/** Long word lists that only some visitors need, asked for when they do: lesson names for search, and exam questions. */
export function loadWords(lang: Lang, part: LoadedPart): Promise<T> {
  if (lang === "ar") return Promise.resolve(arabic);
  const key = `${lang}/${part}`;
  let answer = loading.get(key);
  if (!answer) {
    answer = fetch(`/api/words/${key}`).then(async (response) => {
      if (!response.ok) throw new Error(String(response.status));
      return createT(lang, (await response.json()) as Words);
    });
    loading.set(key, answer);
    // Ask again next time rather than remembering a failure.
    answer.catch(() => loading.delete(key));
  }
  return answer;
}
