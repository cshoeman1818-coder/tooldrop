import type { Metadata } from "next";
import { SubmitDealForm } from "@/components/SubmitDealForm";

export const metadata: Metadata = {
  title: "Submit a Deal",
  description:
    "Send ToolDrop a power tool deal, battery bundle, or free-tool promo for review.",
};

export default function SubmitPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        Submit a deal
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Share a verified price drop, battery kit, free-tool bundle, or clearance
        find. Submissions go to the review queue and are never published
        automatically.
      </p>
      <div className="mt-6">
        <SubmitDealForm />
      </div>
    </main>
  );
}
