export const CATEGORIES = [
  "All",
  "Power Tools",
  "Battery Kits",
  "Free-Tool Bundles",
  "Hand Tools",
  "Shop & Storage",
  "Accessories",
] as const;

export const DEAL_TYPES = [
  "price_drop",
  "free_tool_bundle",
  "battery_kit",
  "clearance",
] as const;

export const SORT_OPTIONS = [
  "Biggest Discount",
  "Lowest Price",
  "Newest",
] as const;

export type Category = (typeof CATEGORIES)[number];
export type DealType = (typeof DEAL_TYPES)[number];
export type SortOption = (typeof SORT_OPTIONS)[number];

export type Deal = {
  id: number;
  title: string;
  brand: string;
  retailer: string;
  category: string;
  deal_type: string;
  sale_price: number;
  regular_price: number | null;
  discount_pct: number | null;
  url: string;
  summary: string;
  verified_at: string | null;
  active: boolean;
  created_at: string;
};

export type SeedDeal = {
  title: string;
  brand: string;
  retailer: string;
  category: string;
  deal_type: string;
  sale_price: number;
  regular_price: number | null;
  discount_pct: number | null;
  url: string;
  summary: string;
  verified_at: string;
};

export type ActiveSponsor = {
  slug: string;
  sponsor_name: string;
  banner_text: string;
  target_url: string;
};

export type SponsorStats = {
  verifiedDeals: number;
  pageviewsLast30Days: number;
  newsletterSubscribers: number;
};

export const DEAL_TYPE_LABELS: Record<string, string> = {
  price_drop: "Price Drop",
  free_tool_bundle: "Free Tool Bundle",
  battery_kit: "Battery Kit",
  clearance: "Clearance",
};

export const RETAILERS = [
  "Home Depot",
  "Lowe's",
  "Acme Tools",
  "Amazon",
  "Ohio Power Tool",
  "The Tool Nut",
  "Direct Tools Factory Outlet",
] as const;
