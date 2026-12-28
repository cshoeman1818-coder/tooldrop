import { DEAL_TYPES } from "@/lib/types";
import { hasDatabase, query } from "@/lib/db";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";
import {
  asOptionalNumber,
  asTrimmedString,
  isBlockedEmail,
  isValidHttpUrl,
  normalizeEmail,
} from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const title = asTrimmedString(body.title, 200);
    const brand = asTrimmedString(body.brand, 80);
    const retailer = asTrimmedString(body.retailer, 80);
    const category = asTrimmedString(body.category, 80);
    const dealType = asTrimmedString(body.deal_type, 40);
    const salePrice = asOptionalNumber(body.sale_price);
    const regularPrice = asOptionalNumber(body.regular_price);
    const url = asTrimmedString(body.url, 1000);
    const summary = asTrimmedString(body.summary, 500);
    const submitterEmailRaw = asTrimmedString(body.submitter_email, 254);
    const submitterEmail = submitterEmailRaw
      ? normalizeEmail(submitterEmailRaw)
      : null;

    if (!title || !brand || !retailer || !category || !summary) {
      return Response.json(
        { error: "Title, brand, retailer, category, and summary are required." },
        { status: 400 },
      );
    }
    if (!DEAL_TYPES.includes(dealType as (typeof DEAL_TYPES)[number])) {
      return Response.json({ error: "Choose a valid deal type." }, { status: 400 });
    }
    if (salePrice === null || salePrice < 0) {
      return Response.json({ error: "Enter a valid sale price." }, { status: 400 });
    }
    if (!isValidHttpUrl(url)) {
      return Response.json({ error: "Enter a valid deal URL." }, { status: 400 });
    }
    if (submitterEmail && isBlockedEmail(submitterEmail)) {
      return Response.json(
        { error: "Please use a real submitter email, or leave it blank." },
        { status: 400 },
      );
    }
    if (!hasDatabase()) {
      return Response.json(
        { error: "Deal submissions are not available yet." },
        { status: 503 },
      );
    }

    const result = await query<{ id: number }>(
      `INSERT INTO submissions (
        title, brand, retailer, category, deal_type, sale_price,
        regular_price, url, summary, submitter_email, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending')
      RETURNING id`,
      [
        title,
        brand,
        retailer,
        category,
        dealType,
        salePrice,
        regularPrice,
        url,
        summary,
        submitterEmail,
      ],
    );

    return Response.json({ ok: true, id: result.rows[0]?.id });
  } catch (error) {
    await logServerError(
      "/api/submissions",
      errorMessage(error),
      errorStack(error),
    );
    return Response.json({ error: "Unable to save submission" }, { status: 500 });
  }
}
