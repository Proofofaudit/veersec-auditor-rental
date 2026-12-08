import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { AuthSessionProvider } from "@/components/auth/AuthSessionProvider";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { SiteNav } from "@/components/shell/SiteNav";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://veersec.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "VeerSec Auditor Rental · On-Demand Web3 Security Researchers",
    template: "%s · VeerSec",
  },
  description:
    "Reserve verified T1–T4 Web3 security researchers by the hour, day, or month. Non-overlapping schedule locks, Base Sepolia USDC escrow verification, and proof-bound settlement.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "VeerSec Auditor Rental",
    title: "VeerSec Auditor Rental",
    description:
      "Tier-gated Web3 auditor rental with Base Sepolia (84532) USDC escrow verification and 7-day proof acceptance windows.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "VeerSec Auditor Rental",
    description:
      "Reserve vetted smart contract auditors by slot with non-overlapping schedule locks and Base Sepolia USDC escrow.",
  },
};

export const viewport: Viewport = {
  themeColor: "#08090c",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="flex min-h-screen flex-col bg-[var(--vs-bg)] text-[var(--vs-fg)] antialiased selection:bg-[var(--vs-accent)] selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--vs-fg)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#08090c]"
        >
          Skip to main content
        </a>
        <AuthSessionProvider>
          <SiteNav />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </AuthSessionProvider>
      </body>
    </html>
  );
}
