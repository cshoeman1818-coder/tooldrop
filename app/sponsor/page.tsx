import type { Metadata } from "next";
import { SponsorInquiryForm } from "@/components/SponsorInquiryForm";
import { getSponsorStats } from "@/lib/deals";

export const metadata: Metadata = {
  title: "Sponsor ToolDrop",
  description:
    "Reach tool buyers every Thursday with the ToolDrop sponsor bar and newsletter mention.",
};

export default function SponsorPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        Sponsor ToolDrop
      </h1>
      <p className="mt-2 text-slate-600">
        Put your brand in front of people shopping for drills, batteries, and
        shop gear. One weekly sponsor gets the site bar plus a Thursday
        newsletter mention.
      </p>

      <SponsorStats />

      <section className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="text-lg font-semibold text-slate-900">Sponsor offer</h2>
        <p className="mt-2 text-3xl font-bold text-slate-900">$150 / week</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
          <li>Sitewide sponsor bar with a tracked outbound link</li>
          <li>Thursday newsletter mention to ToolDrop subscribers</li>
          <li>No checkout — we confirm the week over email</li>
        </ul>
      </section>

      <div className="mt-6">
        <SponsorInquiryForm />
      </div>
    </main>
  );
}

async function SponsorStats() {
  const stats = await getSponsorStats();
  return (
    <dl className="mt-6 grid gap-3 sm:grid-cols-3">
      <Stat label="Verified deals" value={stats.verifiedDeals} />
      <Stat label="Pageviews, last 30 days" value={stats.pageviewsLast30Days} />
      <Stat label="Newsletter subscribers" value={stats.newsletterSubscribers} />
    </dl>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 text-2xl font-bold text-slate-900">
        {value.toLocaleString("en-US")}
      </dd>
    </div>
  );
}
