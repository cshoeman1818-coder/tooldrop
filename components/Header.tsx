import Link from "next/link";

export function Header() {
  return (
    <header className="bg-[#111827] text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-xl font-bold tracking-tight">ToolDrop</span>
          <span className="hidden text-xs font-medium text-amber-400 sm:inline">
            Verified tool deals
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/" className="text-slate-200 hover:text-amber-400">
            Deals
          </Link>
          <Link href="/submit" className="text-slate-200 hover:text-amber-400">
            Submit
          </Link>
          <Link href="/sponsor" className="text-slate-200 hover:text-amber-400">
            Sponsor
          </Link>
        </nav>
      </div>
    </header>
  );
}
