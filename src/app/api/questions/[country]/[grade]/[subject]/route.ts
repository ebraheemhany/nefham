import { courseKey, findPlace } from "@/lib/course";
import { publishedQuestions } from "@/lib/server/content";

/** The team's published questions for a subject, by lesson. */
export async function GET(_: Request, { params }: RouteContext<"/api/questions/[country]/[grade]/[subject]">) {
  const place = await params;
  if (!findPlace(place)) return new Response(null, { status: 404 });
  return Response.json(await publishedQuestions(courseKey(place)), { headers: { "cache-control": "no-cache" } });
}
