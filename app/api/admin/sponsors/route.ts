import { revalidateTag } from "next/cache";
import { isAdminAuthorized, unauthorizedResponse } from "@/lib/admin-auth";
import { hasDatabase, query } from "@/lib/db";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";
import { toIsoDate, toIsoTimestamp } from "@/lib/format";
import { asTrimmedString, isValidHttpUrl } from "@/lib/validation";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();

  try {
    if (!hasDatabase()) {
      return Response.json({ weeks: [], inquiries: [] });
    }
    const [weeks, inquiries] = await Promise.all([
      query(`SELECT * FROM sponsor_weeks ORDER BY created_at DESC`),
      query(`SELECT * FROM sponsor_inquiries ORDER BY created_at DESC`),
    ]);
    return Response.json({
      weeks: weeks.rows.map((row) => ({
        ...row,
        week_start: toIsoDate(row.week_start),
        created_at: toIsoTimestamp(row.created_at),
      })),
      inquiries: inquiries.rows.map((row) => ({
        ...row,
        created_at: toIsoTimestamp(row.created_at),
      })),
    });
  } catch (error) {
    await logServerError(
      "/api/admin/sponsors",
      errorMessage(error),
      errorStack(error),
    );
    return Response.json({ error: "Unable to load sponsors" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();

  try {
    if (!hasDatabase()) {
      return Response.json({ error: "Database is not configured." }, { status: 503 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const id = body.id === undefined || body.id === null ? null : Number(body.id);
    const slug = asTrimmedString(body.slug, 80)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "");
    const sponsorName = asTrimmedString(body.sponsor_name, 120);
    const bannerText = asTrimmedString(body.banner_text, 200);
    const targetUrl = asTrimmedString(body.target_url, 1000);
    const weekStart = asTrimmedString(body.week_start, 20) || null;
    const active = Boolean(body.active);

    if (!slug || !sponsorName || !bannerText || !isValidHttpUrl(targetUrl)) {
      return Response.json(
        {
          error:
            "slug, sponsor_name, banner_text, and a valid target_url are required.",
        },
        { status: 400 },
      );
    }

    if (active) {
      await query(`UPDATE sponsor_weeks SET active = FALSE WHERE active = TRUE`);
    }

    if (id && Number.isInteger(id)) {
      const updated = await query(
        `UPDATE sponsor_weeks
         SET slug = $2, sponsor_name = $3, banner_text = $4, target_url = $5,
             week_start = $6, active = $7
         WHERE id = $1
         RETURNING *`,
        [id, slug, sponsorName, bannerText, targetUrl, weekStart, active],
      );
      if (!updated.rows[0]) {
        return Response.json({ error: "Sponsor week not found." }, { status: 404 });
      }
      revalidateTag("sponsor", "max");
      return Response.json({ ok: true, week: updated.rows[0] });
    }

    const inserted = await query(
      `INSERT INTO sponsor_weeks (
        slug, sponsor_name, banner_text, target_url, week_start, active
      ) VALUES ($1,$2,$3,$4,$5,$6)
      ON CONFLICT (slug) DO UPDATE SET
        sponsor_name = EXCLUDED.sponsor_name,
        banner_text = EXCLUDED.banner_text,
        target_url = EXCLUDED.target_url,
        week_start = EXCLUDED.week_start,
        active = EXCLUDED.active
      RETURNING *`,
      [slug, sponsorName, bannerText, targetUrl, weekStart, active],
    );
    revalidateTag("sponsor", "max");
    return Response.json({ ok: true, week: inserted.rows[0] });
  } catch (error) {
    await logServerError(
      "/api/admin/sponsors",
      errorMessage(error),
      errorStack(error),
    );
    return Response.json({ error: "Unable to save sponsor week" }, { status: 500 });
  }
}
