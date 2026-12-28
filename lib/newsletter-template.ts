import { formatPrice } from "@/lib/format";
import type { ActiveSponsor, Deal } from "@/lib/types";

const SITE_URL = "https://gettooldrop.com";

export function weeklyNewsletterSubject(weekOf: string): string {
  return `ToolDrop Thursday: 5 verified tool deals for ${weekOf}`;
}

export function renderWeeklyNewsletter(options: {
  deals: Deal[];
  sponsor?: ActiveSponsor | null;
  weekOf?: string;
}): { subject: string; html: string } {
  const weekOf =
    options.weekOf ??
    new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  const picks = options.deals.slice(0, 5);
  const sponsorLine = options.sponsor
    ? `Sponsored by ${escapeHtml(options.sponsor.sponsor_name)}`
    : "Sponsored by ToolDrop — reply if you want this slot";

  const items = picks
    .map((deal, index) => {
      const price = formatPrice(deal.sale_price);
      const discount =
        deal.discount_pct !== null ? ` · ${Math.round(deal.discount_pct)}% off` : "";
      return `<li style="margin:0 0 12px;line-height:1.45;">
        <strong>${index + 1}. ${escapeHtml(deal.title)}</strong><br />
        ${escapeHtml(deal.brand)} at ${escapeHtml(deal.retailer)} — ${price}${discount}<br />
        <a href="${SITE_URL}" style="color:#d97706;">See it on ToolDrop</a>
      </li>`;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;padding:24px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background:#ffffff;border:1px solid #e2e8f0;">
            <tr>
              <td style="background:#111827;color:#ffffff;padding:20px 24px;">
                <div style="font-size:22px;font-weight:700;letter-spacing:-0.02em;">ToolDrop</div>
                <div style="color:#f59e0b;font-size:13px;margin-top:4px;">Verified power tool deals, every Thursday</div>
              </td>
            </tr>
            <tr>
              <td style="padding:24px;">
                <p style="margin:0 0 16px;font-size:16px;">Here are this week's top 5 verified picks:</p>
                <ol style="padding-left:18px;margin:0 0 20px;">${items}</ol>
                <p style="margin:0 0 16px;">
                  <a href="${SITE_URL}" style="display:inline-block;background:#f59e0b;color:#111827;text-decoration:none;font-weight:700;padding:10px 16px;">Browse all deals</a>
                </p>
                <p style="margin:0;color:#64748b;font-size:13px;">${sponsorLine}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    subject: weeklyNewsletterSubject(weekOf),
    html,
  };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
