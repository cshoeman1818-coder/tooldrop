import { NextResponse } from "next/server";
import { ensureSchema, hasDatabase, query } from "@/lib/db";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";

export async function GET(
  request: Request,
  ctx: RouteContext<"/go/[sponsor]">,
) {
  const { sponsor } = await ctx.params;
  const fallback = new URL("/sponsor", request.url);

  if (!hasDatabase()) {
    return NextResponse.redirect(fallback, 302);
  }

  try {
    await ensureSchema();
    const result = await query<{ slug: string; target_url: string }>(
      `SELECT slug, target_url FROM sponsor_weeks
       WHERE slug = $1 AND active = TRUE
       LIMIT 1`,
      [sponsor],
    );
    const row = result.rows[0];
    if (!row) {
      return NextResponse.redirect(fallback, 302);
    }

    await query(
      `INSERT INTO sponsor_clicks (sponsor_slug, referrer, user_agent)
       VALUES ($1, $2, $3)`,
      [
        row.slug,
        request.headers.get("referer"),
        request.headers.get("user-agent"),
      ],
    );

    return NextResponse.redirect(row.target_url, 302);
  } catch (error) {
    await logServerError("/go/[sponsor]", errorMessage(error), errorStack(error));
    return NextResponse.redirect(fallback, 302);
  }
}
