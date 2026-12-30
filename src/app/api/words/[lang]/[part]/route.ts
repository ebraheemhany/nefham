import { isLang, langs } from "@/i18n/config";
import { loadedParts, wordsOf, type LoadedPart } from "@/i18n/words";

/** Built ahead of time: the words of one part in one language. */
export const generateStaticParams = () => langs.filter((lang) => lang !== "ar").flatMap((lang) => Object.keys(loadedParts).map((part) => ({ lang, part })));

export async function GET(_: Request, { params }: RouteContext<"/api/words/[lang]/[part]">) {
  const { lang, part } = await params;
  if (!isLang(lang) || !Object.hasOwn(loadedParts, part)) return new Response(null, { status: 404 });
  return Response.json(wordsOf(lang, loadedParts[part as LoadedPart]));
}
