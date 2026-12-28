import { hasDatabase, query } from "@/lib/db";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";
import { asTrimmedString } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { query?: unknown };
    const searchQuery = asTrimmedString(body.query, 200);
    if (!searchQuery) {
      return Response.json({ error: "Query is required" }, { status: 400 });
    }

    if (hasDatabase()) {
      await query("INSERT INTO zero_result_searches (query) VALUES ($1)", [
        searchQuery,
      ]);
    }

    return Response.json({ ok: true });
  } catch (error) {
    await logServerError(
      "/api/searches/zero",
      errorMessage(error),
      errorStack(error),
    );
    return Response.json({ error: "Unable to log search" }, { status: 500 });
  }
}
