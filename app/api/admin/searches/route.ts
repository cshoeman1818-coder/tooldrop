import { isAdminAuthorized, unauthorizedResponse } from "@/lib/admin-auth";
import { hasDatabase, query } from "@/lib/db";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();

  try {
    if (!hasDatabase()) {
      return Response.json({ searches: [] });
    }
    const result = await query<{ query: string; count: string }>(
      `SELECT query, COUNT(*)::text AS count
       FROM zero_result_searches
       GROUP BY query
       ORDER BY COUNT(*) DESC, query ASC
       LIMIT 100`,
    );
    return Response.json({
      searches: result.rows.map((row) => ({
        query: row.query,
        count: Number(row.count),
      })),
    });
  } catch (error) {
    await logServerError(
      "/api/admin/searches",
      errorMessage(error),
      errorStack(error),
    );
    return Response.json({ error: "Unable to load searches" }, { status: 500 });
  }
}
