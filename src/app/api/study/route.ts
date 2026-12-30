import { currentUser, openAccounts } from "@/lib/server/auth";
import { mergeDocs, repairDoc } from "@/lib/study-doc";

const LARGEST = 1_000_000;

/** The browser's address and ours must match. The session cookie is SameSite=Lax as well. */
function fromOurPages(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return origin !== null && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Takes this device's copy of the student's data, merges it with the stored one, and answers
 * with the result. 204 means the device already has everything.
 */
export async function POST(request: Request) {
  if (!fromOurPages(request)) return new Response(null, { status: 403 });
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  if (user.role !== "student") return new Response(null, { status: 403 });

  const body = await request.text();
  if (body.length > LARGEST) return new Response(null, { status: 413 });
  let sent;
  try {
    sent = repairDoc(JSON.parse(body));
  } catch {
    return new Response(null, { status: 400 });
  }

  const { client } = (await openAccounts())!;
  const change = await client.transaction("write");
  try {
    const { rows } = await change.execute({ sql: "SELECT data FROM study WHERE user_id = ?", args: [user.id] });
    const merged = rows[0] ? mergeDocs(sent, repairDoc(JSON.parse(String(rows[0].data)))) : sent;
    const data = JSON.stringify(merged);
    await change.execute({
      sql: "INSERT INTO study (user_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT (user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at",
      args: [user.id, data, Date.now()],
    });
    await change.commit();
    return data === JSON.stringify(sent) ? new Response(null, { status: 204 }) : new Response(data, { headers: { "content-type": "application/json" } });
  } finally {
    change.close();
  }
}
