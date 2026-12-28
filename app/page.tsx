import { DealBoard } from "@/components/DealBoard";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { getActiveDeals } from "@/lib/deals";

export default async function HomePage() {
  const deals = await getActiveDeals();

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-4">
      <div className="mb-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Best verified tool deals
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Price drops, battery kits, and free-tool bundles from the retailers
          tool buyers actually shop.
        </p>
      </div>
      <DealBoard deals={deals} />
      <div className="mt-8">
        <NewsletterSignup />
      </div>
    </main>
  );
}
