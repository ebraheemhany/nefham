import { countries } from "@/data/curriculum";
import { publishedOutlines } from "@/lib/server/content";

/** The subjects the team has published in a grade, or in the whole country with "all". */
export async function GET(_: Request, { params }: RouteContext<"/api/outline/[country]/[grade]">) {
  const { country, grade } = await params;
  const found = countries.find((item) => item.id === country);
  if (!found || (grade !== "all" && !found.grades.some((item) => item.slug === grade))) return new Response(null, { status: 404 });
  return Response.json(await publishedOutlines(country, grade === "all" ? null : grade), { headers: { "cache-control": "no-cache" } });
}
