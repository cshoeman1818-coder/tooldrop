import { hasDatabase, query } from "@/lib/db";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";
import { botEmail, FROM_EMAIL, getResend, ownerEmail } from "@/lib/resend";
import {
  asTrimmedString,
  isBlockedEmail,
  normalizeEmail,
} from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = asTrimmedString(body.name, 120);
    const company = asTrimmedString(body.company, 120) || null;
    const email = normalizeEmail(asTrimmedString(body.email, 254));
    const website = asTrimmedString(body.website, 300) || null;
    const preferredWeek = asTrimmedString(body.preferred_week, 80) || null;
    const notes = asTrimmedString(body.notes, 2000) || null;

    if (!name || !email || isBlockedEmail(email)) {
      return Response.json(
        { error: "Name and a real email address are required." },
        { status: 400 },
      );
    }
    if (!hasDatabase()) {
      return Response.json(
        { error: "Sponsor inquiries are not available yet." },
        { status: 503 },
      );
    }

    const inserted = await query<{ id: number }>(
      `INSERT INTO sponsor_inquiries (
        name, company, email, website, preferred_week, notes
      ) VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING id`,
      [name, company, email, website, preferredWeek, notes],
    );

    const resend = getResend();
    if (resend) {
      const inquiryId = inserted.rows[0]?.id ?? "unknown";
      const { error } = await resend.emails.send(
        {
          from: FROM_EMAIL,
          to: [ownerEmail(), botEmail()],
          replyTo: email,
          subject: `ToolDrop sponsor inquiry from ${name}`,
          html: `<p>New sponsor inquiry #${inquiryId}</p>
            <ul>
              <li>Name: ${escapeHtml(name)}</li>
              <li>Company: ${escapeHtml(company ?? "—")}</li>
              <li>Email: ${escapeHtml(email)}</li>
              <li>Website: ${escapeHtml(website ?? "—")}</li>
              <li>Preferred week: ${escapeHtml(preferredWeek ?? "—")}</li>
              <li>Notes: ${escapeHtml(notes ?? "—")}</li>
            </ul>`,
        },
        { idempotencyKey: `sponsor-inquiry/${inquiryId}` },
      );
      if (error) {
        await logServerError("/api/sponsors/inquire", error.message);
      }
    }

    return Response.json({ ok: true });
  } catch (error) {
    await logServerError(
      "/api/sponsors/inquire",
      errorMessage(error),
      errorStack(error),
    );
    return Response.json({ error: "Unable to save inquiry" }, { status: 500 });
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
