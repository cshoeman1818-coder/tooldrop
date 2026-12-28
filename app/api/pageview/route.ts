import { hasDatabase, query } from "@/lib/db";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";
import { asTrimmedString } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { path?: unknown; referrer?: unknown };
    const path = asTrimmedString(body.path, 300) || "/";
    const referrer = asTrimmedString(body.referrer, 500) || null;

    if (hasDatabase()) {
      await query("INSERT INTO pageviews (path, referrer) VALUES ($1, $2)", [
        path,
        referrer,
      ]);
    }

    return Response.json({ ok: true });
  } catch (error) {
    await logServerError("/api/pageview", errorMessage(error), errorStack(error));
    return Response.json({ ok: false }, { status: 500 });
  }
}
