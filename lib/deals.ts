import { cacheLife, cacheTag } from "next/cache";
import {
  ensureSchema,
  hasDatabase,
  mapDeal,
  query,
  seedDealsAsEntries,
} from "@/lib/db";
import type { ActiveSponsor, Deal, SponsorStats } from "@/lib/types";

export async function getActiveDeals(): Promise<Deal[]> {
  "use cache";
  cacheTag("deals");
  cacheLife("minutes");

  if (!hasDatabase()) {
    return seedDealsAsEntries();
  }

  try {
    await ensureSchema();
    const result = await query(
      `SELECT * FROM entries WHERE active = TRUE
       ORDER BY verified_at DESC NULLS LAST, created_at DESC, id DESC`,
    );
    return result.rows.map(mapDeal);
  } catch (error) {
    console.error("Falling back to seed deals", error);
    return seedDealsAsEntries();
  }
}

export async function getActiveSponsor(): Promise<ActiveSponsor | null> {
  "use cache";
  cacheTag("sponsor");
  cacheLife("minutes");

  if (!hasDatabase()) return null;

  try {
    await ensureSchema();
    const result = await query<{
      slug: string;
      sponsor_name: string;
      banner_text: string;
      target_url: string;
    }>(
      `SELECT slug, sponsor_name, banner_text, target_url
       FROM sponsor_weeks
       WHERE active = TRUE
       ORDER BY week_start DESC NULLS LAST, created_at DESC
       LIMIT 1`,
    );
    return result.rows[0] ?? null;
  } catch (error) {
    console.error("Unable to load active sponsor", error);
    return null;
  }
}

export async function getSponsorStats(): Promise<SponsorStats> {
  "use cache";
  cacheTag("stats");
  cacheLife("minutes");

  const fallback: SponsorStats = {
    verifiedDeals: seedDealsAsEntries().length,
    pageviewsLast30Days: 0,
    newsletterSubscribers: 0,
  };

  if (!hasDatabase()) return fallback;

  try {
    await ensureSchema();
    const [deals, pageviews, signups] = await Promise.all([
      query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM entries WHERE active = TRUE",
      ),
      query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM pageviews WHERE created_at >= NOW() - INTERVAL '30 days'",
      ),
      query<{ count: string }>("SELECT COUNT(*)::text AS count FROM signups"),
    ]);

    return {
      verifiedDeals: Number(deals.rows[0]?.count ?? fallback.verifiedDeals),
      pageviewsLast30Days: Number(pageviews.rows[0]?.count ?? 0),
      newsletterSubscribers: Number(signups.rows[0]?.count ?? 0),
    };
  } catch (error) {
    console.error("Unable to load sponsor stats", error);
    return fallback;
  }
}

export function pickTopDeals(deals: Deal[], count = 5): Deal[] {
  return [...deals]
    .sort((a, b) => {
      const discountA = a.discount_pct ?? -1;
      const discountB = b.discount_pct ?? -1;
      if (discountB !== discountA) return discountB - discountA;
      return a.sale_price - b.sale_price;
    })
    .slice(0, count);
}
