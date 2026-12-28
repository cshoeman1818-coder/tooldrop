"use client";

import { FormEvent, useState } from "react";

export function SponsorInquiryForm() {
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
      const response = await fetch("/api/sponsors/inquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          company: data.get("company"),
          email: data.get("email"),
          website: data.get("website"),
          preferred_week: data.get("preferred_week"),
          notes: data.get("notes"),
        }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(payload.error || "Could not send that inquiry.");
        return;
      }
      setStatus("success");
      setMessage("Thanks. We'll follow up about sponsoring ToolDrop.");
      form.reset();
    } catch {
      setStatus("error");
      setMessage("Could not send that inquiry.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Get in touch</h2>
      <Field label="Name" name="name" required />
      <Field label="Company" name="company" />
      <Field label="Email" name="email" type="email" required />
      <Field label="Website" name="website" type="url" />
      <Field label="Preferred week" name="preferred_week" placeholder="Week of Jan 8" />
      <label className="block text-sm font-medium text-slate-700">
        Notes
        <textarea
          name="notes"
          rows={4}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
        />
      </label>
      <button
        type="submit"
        disabled={status === "loading"}
        className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-[#111827] hover:bg-amber-400 disabled:opacity-60"
      >
        {status === "loading" ? "Sending..." : "Send inquiry"}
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
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
      />
    </label>
  );
}
