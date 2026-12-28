import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageviewTracker } from "@/components/PageviewTracker";
import { SponsorBar } from "@/components/SponsorBar";
import { getActiveSponsor } from "@/lib/deals";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://gettooldrop.com";

export const metadata: Metadata = {
  metadataBase: new URL("https://gettooldrop.com"),
  title: {
    default: "ToolDrop — Verified Power Tool Deals",
    template: "%s · ToolDrop",
  },
  description:
    "Live tracker of verified power tool deals, battery bundles, and free-tool promos from Home Depot, Lowe's, Acme Tools, Amazon, and more. Weekly Thursday newsletter.",
  applicationName: "ToolDrop",
  keywords: [
    "power tool deals",
    "Milwaukee deals",
    "DeWalt deals",
    "battery kit deals",
    "free tool promo",
    "ToolDrop",
  ],
  authors: [{ name: "ToolDrop", url: siteUrl }],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "ToolDrop",
    title: "ToolDrop — Verified Power Tool Deals",
    description:
      "Verified power tool deals, battery bundles, and free-tool promos, plus a Thursday newsletter.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolDrop — Verified Power Tool Deals",
    description:
      "Verified power tool deals, battery bundles, and free-tool promos, plus a Thursday newsletter.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <Header />
        <SponsorSlot />
        <Suspense fallback={null}>
          <PageviewTracker />
        </Suspense>
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}

async function SponsorSlot() {
  const sponsor = await getActiveSponsor();
  return <SponsorBar sponsor={sponsor} />;
}
