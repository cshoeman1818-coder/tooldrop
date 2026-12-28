"use client";

import { FormEvent, useState } from "react";
import { CATEGORIES, DEAL_TYPE_LABELS, DEAL_TYPES, RETAILERS } from "@/lib/types";

const CATEGORY_OPTIONS = CATEGORIES.filter((category) => category !== "All");

export function SubmitDealForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.get("title"),
          brand: data.get("brand"),
          retailer: data.get("retailer"),
          category: data.get("category"),
          deal_type: data.get("deal_type"),
          sale_price: data.get("sale_price"),
          regular_price: data.get("regular_price"),
          url: data.get("url"),
          summary: data.get("summary"),
          submitter_email: data.get("submitter_email"),
        }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(payload.error || "Could not submit that deal.");
        return;
      }
      setStatus("success");
      setMessage("Thanks. We'll review this deal before it goes live.");
      form.reset();
    } catch {
      setStatus("error");
      setMessage("Could not submit that deal.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <Field label="Title" name="title" required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Brand" name="brand" required />
        <SelectField label="Retailer" name="retailer" options={[...RETAILERS]} required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Category"
          name="category"
          options={[...CATEGORY_OPTIONS]}
          required
        />
        <SelectField
          label="Deal type"
          name="deal_type"
          options={[...DEAL_TYPES]}
          labels={DEAL_TYPE_LABELS}
          required
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sale price" name="sale_price" type="number" step="0.01" required />
        <Field label="Regular price (optional)" name="regular_price" type="number" step="0.01" />
      </div>
      <Field label="Deal URL" name="url" type="url" required />
      <label className="block text-sm font-medium text-slate-700">
        Summary
        <textarea
          name="summary"
          required
          rows={3}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
        />
      </label>
      <Field label="Your email (optional)" name="submitter_email" type="email" />
      <button
        type="submit"
        disabled={status === "loading"}
        className="rounded-lg bg-[#111827] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {status === "loading" ? "Submitting..." : "Submit deal"}
      </button>
      {message ? (
        <p className={`text-sm ${status === "error" ? "text-red-600" : "text-emerald-700"}`}>
          {message}
        </p>
      ) : null}
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  step,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  step?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        step={step}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
      />
    </label>
  );
}

function SelectField({
  label,
  name,
  options,
  labels,
  required,
}: {
  label: string;
  name: string;
  options: string[];
  labels?: Record<string, string>;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <select
        name={name}
        required={required}
        defaultValue=""
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
      >
        <option value="" disabled>
          Select {label.toLowerCase()}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {labels?.[option] ?? option}
          </option>
        ))}
      </select>
    </label>
  );
}
