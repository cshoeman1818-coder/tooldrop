import { isAdminAuthorized, unauthorizedResponse } from "@/lib/admin-auth";
import { hasDatabase, query } from "@/lib/db";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";
import { toIsoTimestamp, toNumber } from "@/lib/format";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();

  try {
    if (!hasDatabase()) {
      return Response.json({ submissions: [] });
    }
    const result = await query(
      `SELECT * FROM submissions WHERE status = 'pending' ORDER BY created_at ASC`,
    );
    return Response.json({
      submissions: result.rows.map((row) => ({
        ...row,
        sale_price: toNumber(row.sale_price),
        regular_price: toNumber(row.regular_price),
        created_at: toIsoTimestamp(row.created_at),
        reviewed_at: row.reviewed_at ? toIsoTimestamp(row.reviewed_at) : null,
      })),
    });
  } catch (error) {
    await logServerError(
      "/api/admin/queue",
      errorMessage(error),
      errorStack(error),
    );
    return Response.json({ error: "Unable to load queue" }, { status: 500 });
  }
}
