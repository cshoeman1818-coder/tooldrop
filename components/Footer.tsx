import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <p>ToolDrop tracks verified power tool deals every Thursday.</p>
        <div className="flex gap-4">
          <Link href="/submit" className="hover:text-amber-700">
            Submit a deal
          </Link>
          <Link href="/sponsor" className="hover:text-amber-700">
            Sponsor
          </Link>
        </div>
      </div>
    </footer>
  );
}
