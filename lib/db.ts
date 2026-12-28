import { Pool, type QueryResult, type QueryResultRow } from "pg";
import seedDeals from "@/data/seed-deals.json";
import type { Deal, SeedDeal } from "@/lib/types";
import { toIsoDate, toIsoTimestamp, toNumber } from "@/lib/format";

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS entries (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  brand TEXT NOT NULL,
  retailer TEXT NOT NULL,
  category TEXT NOT NULL,
  deal_type TEXT NOT NULL,
  sale_price NUMERIC(10, 2) NOT NULL,
  regular_price NUMERIC(10, 2),
  discount_pct NUMERIC(6, 2),
  url TEXT NOT NULL,
  summary TEXT NOT NULL,
  verified_at DATE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS submissions (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  brand TEXT NOT NULL,
  retailer TEXT NOT NULL,
  category TEXT NOT NULL,
  deal_type TEXT NOT NULL,
  sale_price NUMERIC(10, 2) NOT NULL,
  regular_price NUMERIC(10, 2),
  url TEXT NOT NULL,
  summary TEXT NOT NULL,
  submitter_email TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS signups (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  source TEXT,
  resend_contact_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS zero_result_searches (
  id SERIAL PRIMARY KEY,
  query TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pageviews (
  id SERIAL PRIMARY KEY,
  path TEXT NOT NULL,
  referrer TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sponsor_weeks (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  sponsor_name TEXT NOT NULL,
  banner_text TEXT NOT NULL,
  target_url TEXT NOT NULL,
  week_start DATE,
  active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sponsor_inquiries (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT,
  email TEXT NOT NULL,
  website TEXT,
  preferred_week TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sponsor_clicks (
  id SERIAL PRIMARY KEY,
  sponsor_slug TEXT NOT NULL,
  referrer TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS errors (
  id SERIAL PRIMARY KEY,
  route TEXT NOT NULL,
  message TEXT NOT NULL,
  stack TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

let pool: Pool | null = null;
let schemaPromise: Promise<void> | null = null;

export function getDatabaseUrl(): string {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

export function hasDatabase(): boolean {
  return Boolean(getDatabaseUrl());
}

export function getPool(): Pool {
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new Error("DATABASE_URL or POSTGRES_URL is not set");
  }
  if (!pool) {
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<QueryResult<T>> {
  await ensureSchema();
  return getPool().query<T>(text, params);
}

export function mapDeal(row: QueryResultRow): Deal {
  return {
    id: Number(row.id),
    title: String(row.title),
    brand: String(row.brand),
    retailer: String(row.retailer),
    category: String(row.category),
    deal_type: String(row.deal_type),
    sale_price: toNumber(row.sale_price) ?? 0,
    regular_price: toNumber(row.regular_price),
    discount_pct: toNumber(row.discount_pct),
    url: String(row.url),
    summary: String(row.summary),
    verified_at: toIsoDate(row.verified_at),
    active: Boolean(row.active),
    created_at: toIsoTimestamp(row.created_at),
  };
}

export function seedDealsAsEntries(): Deal[] {
  return (seedDeals as SeedDeal[]).map((deal, index) => ({
    id: index + 1,
    title: deal.title,
    brand: deal.brand,
    retailer: deal.retailer,
    category: deal.category,
    deal_type: deal.deal_type,
    sale_price: deal.sale_price,
    regular_price: deal.regular_price,
    discount_pct: deal.discount_pct,
    url: deal.url,
    summary: deal.summary,
    verified_at: deal.verified_at,
    active: true,
    created_at: `${deal.verified_at}T12:00:00.000Z`,
  }));
}

async function seedEntriesIfEmpty(): Promise<void> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("LOCK TABLE entries IN SHARE ROW EXCLUSIVE MODE");
    const countResult = await client.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM entries",
    );
    if (Number(countResult.rows[0]?.count ?? 0) === 0) {
      for (const deal of seedDeals as SeedDeal[]) {
        await client.query(
          `INSERT INTO entries (
            title, brand, retailer, category, deal_type, sale_price,
            regular_price, discount_pct, url, summary, verified_at, active
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, TRUE)`,
          [
            deal.title,
            deal.brand,
            deal.retailer,
            deal.category,
            deal.deal_type,
            deal.sale_price,
            deal.regular_price,
            deal.discount_pct,
            deal.url,
            deal.summary,
            deal.verified_at,
          ],
        );
      }
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function ensureSchema(): Promise<void> {
  if (!hasDatabase()) return;
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await getPool().query(SCHEMA_SQL);
      await seedEntriesIfEmpty();
    })().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  await schemaPromise;
}
