import { formatPrice } from "@/lib/format";
import { DEAL_TYPE_LABELS, type Deal } from "@/lib/types";

export function DealCard({ deal }: { deal: Deal }) {
  const discount =
    deal.discount_pct !== null ? Math.round(deal.discount_pct) : null;

  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {discount !== null ? (
          <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-[#111827]">
            {discount}% OFF
          </span>
        ) : null}
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {deal.brand}
        </span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          {deal.retailer}
        </span>
        <span className="rounded-full border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
          {DEAL_TYPE_LABELS[deal.deal_type] ?? deal.deal_type}
        </span>
      </div>
      <h2 className="text-base font-semibold leading-snug text-slate-900">
        {deal.title}
      </h2>
      <p className="mt-2 line-clamp-1 text-sm text-slate-600">{deal.summary}</p>
      <div className="mt-4 flex items-end justify-between gap-3">
        <div>
          <div className="text-2xl font-bold tracking-tight text-slate-900">
            {formatPrice(deal.sale_price)}
          </div>
          {deal.regular_price !== null ? (
            <div className="text-sm text-slate-500 line-through">
              {formatPrice(deal.regular_price)}
            </div>
          ) : null}
        </div>
        <a
          href={deal.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center rounded-lg bg-[#111827] px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View Deal
        </a>
      </div>
    </article>
  );
}
