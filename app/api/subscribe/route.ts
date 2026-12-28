import { hasDatabase, query } from "@/lib/db";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";
import { getResend } from "@/lib/resend";
import {
  asTrimmedString,
  isBlockedEmail,
  normalizeEmail,
} from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: unknown; source?: unknown };
    const email = normalizeEmail(asTrimmedString(body.email, 254));
    const source = asTrimmedString(body.source, 80) || "homepage";

    if (!email || isBlockedEmail(email)) {
      return Response.json(
        { error: "Please use a real email address." },
        { status: 400 },
      );
    }

    if (!hasDatabase()) {
      return Response.json(
        { error: "Subscriptions are not available yet." },
        { status: 503 },
      );
    }

    let resendContactId: string | null = null;
    const resend = getResend();
    if (resend) {
      const segmentId = process.env.RESEND_SEGMENT_ID;
      const { data, error } = await resend.contacts.create({
        email,
        unsubscribed: false,
        ...(segmentId ? { segments: [{ id: segmentId }] } : {}),
      });
      if (error) {
        const existing = await resend.contacts.get({ email });
        if (existing.error || !existing.data?.id) {
          await logServerError("/api/subscribe", error.message);
          return Response.json(
            { error: "Could not add that email to the newsletter." },
            { status: 502 },
          );
        }
        resendContactId = existing.data.id;
      } else {
        resendContactId = data?.id ?? null;
      }
    }

    await query(
      `INSERT INTO signups (email, source, resend_contact_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE
       SET resend_contact_id = COALESCE(EXCLUDED.resend_contact_id, signups.resend_contact_id)`,
      [email, source, resendContactId],
    );

    return Response.json({
      ok: true,
      message: "You're on the Thursday list.",
    });
  } catch (error) {
    await logServerError("/api/subscribe", errorMessage(error), errorStack(error));
    return Response.json({ error: "Unable to subscribe" }, { status: 500 });
  }
}
