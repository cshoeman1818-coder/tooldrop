import { Resend } from "resend";

export function getResend(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export function ownerEmail(): string {
  return process.env.OWNER_EMAIL || "c.shoeman1818@gmail.com";
}

export function botEmail(): string {
  return process.env.BOT_EMAIL || "chriss705@mail.grokbot.com";
}

export const FROM_EMAIL = "ToolDrop <hello@gettooldrop.com>";
