"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { ActiveSponsor } from "@/lib/types";

const STORAGE_KEY = "tooldrop-sponsor-bar-dismissed:v1";

type SponsorBarProps = {
  sponsor: ActiveSponsor | null;
};

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function readDismissedId(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function SponsorBar({ sponsor }: SponsorBarProps) {
  const dismissId = sponsor?.slug ?? "house-ad";
  const storedDismissedId = useSyncExternalStore(
    subscribe,
    readDismissedId,
    () => null,
  );
  const [dismissedNow, setDismissedNow] = useState(false);
  const visible = !dismissedNow && storedDismissedId !== dismissId;

  if (!visible) return null;

  const href = sponsor ? `/go/${sponsor.slug}` : "/sponsor";
  const label = sponsor
    ? sponsor.banner_text
    : "Reach tool buyers every Thursday — Sponsor ToolDrop ->";

  return (
    <div className="border-b border-amber-200 bg-amber-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-sm">
        {sponsor ? (
          <a
            href={href}
            className="font-medium text-slate-800 hover:text-amber-800"
          >
            {label}
          </a>
        ) : (
          <Link
            href={href}
            className="font-medium text-slate-800 hover:text-amber-800"
          >
            {label}
          </Link>
        )}
        <button
          type="button"
          aria-label="Dismiss sponsor bar"
          className="rounded px-2 py-1 text-slate-500 hover:bg-amber-100 hover:text-slate-800"
          onClick={() => {
            try {
              window.localStorage.setItem(STORAGE_KEY, dismissId);
            } catch {
              // Ignore storage failures and still hide the bar.
            }
            setDismissedNow(true);
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}
