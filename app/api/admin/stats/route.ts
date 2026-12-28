import { isAdminAuthorized, unauthorizedResponse } from "@/lib/admin-auth";
import { hasDatabase, query } from "@/lib/db";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";

type CountRow = { count: string };

async function count(sql: string): Promise<number> {
  const result = await query<CountRow>(sql);
  return Number(result.rows[0]?.count ?? 0);
}

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();

  try {
    if (!hasDatabase()) {
      return Response.json({
        entries: { total: 0, last_7_days: 0, last_30_days: 0 },
        pending_submissions: { total: 0, last_7_days: 0, last_30_days: 0 },
        signups: { total: 0, last_7_days: 0, last_30_days: 0 },
        pageviews: { total: 0, last_7_days: 0, last_30_days: 0 },
        sponsor_clicks: { total: 0, last_7_days: 0, last_30_days: 0 },
        sponsor_inquiries: { total: 0, last_7_days: 0, last_30_days: 0 },
        errors: { total: 0, last_7_days: 0, last_30_days: 0 },
      });
    }

    const tables = [
      ["entries", "entries"],
      ["pending_submissions", "submissions"],
      ["signups", "signups"],
      ["pageviews", "pageviews"],
      ["sponsor_clicks", "sponsor_clicks"],
      ["sponsor_inquiries", "sponsor_inquiries"],
      ["errors", "errors"],
    ] as const;

    const stats: Record<
      string,
      { total: number; last_7_days: number; last_30_days: number }
    > = {};

    for (const [key, table] of tables) {
      const pendingFilter =
        key === "pending_submissions" ? " WHERE status = 'pending'" : "";
      const andPending =
        key === "pending_submissions" ? " AND status = 'pending'" : "";
      stats[key] = {
        total: await count(`SELECT COUNT(*)::text AS count FROM ${table}${pendingFilter}`),
        last_7_days: await count(
          `SELECT COUNT(*)::text AS count FROM ${table} WHERE created_at >= NOW() - INTERVAL '7 days'${andPending}`,
        ),
        last_30_days: await count(
          `SELECT COUNT(*)::text AS count FROM ${table} WHERE created_at >= NOW() - INTERVAL '30 days'${andPending}`,
        ),
      };
    }

    return Response.json(stats);
  } catch (error) {
    await logServerError(
      "/api/admin/stats",
      errorMessage(error),
      errorStack(error),
    );
    return Response.json({ error: "Unable to load stats" }, { status: 500 });
  }
}
