import { revalidateTag } from "next/cache";
import { isAdminAuthorized, unauthorizedResponse } from "@/lib/admin-auth";
import { hasDatabase, query } from "@/lib/db";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";
import { toNumber } from "@/lib/format";

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();

  try {
    const body = (await request.json()) as { id?: unknown; action?: unknown };
    const id = Number(body.id);
    const action = body.action;
    if (!Number.isInteger(id) || (action !== "approve" && action !== "reject")) {
      return Response.json(
        { error: "Provide a submission id and action of approve or reject." },
        { status: 400 },
      );
    }
    if (!hasDatabase()) {
      return Response.json({ error: "Database is not configured." }, { status: 503 });
    }

    const existing = await query(`SELECT * FROM submissions WHERE id = $1`, [id]);
    const submission = existing.rows[0];
    if (!submission) {
      return Response.json({ error: "Submission not found." }, { status: 404 });
    }
    if (submission.status !== "pending") {
      return Response.json(
        { error: "Submission has already been reviewed." },
        { status: 409 },
      );
    }

    if (action === "reject") {
      await query(
        `UPDATE submissions SET status = 'rejected', reviewed_at = NOW() WHERE id = $1`,
        [id],
      );
      return Response.json({ ok: true, status: "rejected" });
    }

    const salePrice = toNumber(submission.sale_price) ?? 0;
    const regularPrice = toNumber(submission.regular_price);
    const discountPct =
      regularPrice && regularPrice > salePrice
        ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
        : null;

    await query(
      `INSERT INTO entries (
        title, brand, retailer, category, deal_type, sale_price,
        regular_price, discount_pct, url, summary, verified_at, active
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, CURRENT_DATE, TRUE)`,
      [
        submission.title,
        submission.brand,
        submission.retailer,
        submission.category,
        submission.deal_type,
        salePrice,
        regularPrice,
        discountPct,
        submission.url,
        submission.summary,
      ],
    );
    await query(
      `UPDATE submissions SET status = 'approved', reviewed_at = NOW() WHERE id = $1`,
      [id],
    );
    revalidateTag("deals", "max");
    revalidateTag("stats", "max");

    return Response.json({ ok: true, status: "approved" });
  } catch (error) {
    await logServerError(
      "/api/admin/approve",
      errorMessage(error),
      errorStack(error),
    );
    return Response.json({ error: "Unable to review submission" }, { status: 500 });
  }
}
