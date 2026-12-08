import type { Metadata } from "next";
import Link from "next/link";
import { MarketplaceFeed } from "@/components/rental/MarketplaceFeed";
import { Arrow, PageHeader, Section } from "@/components/ui/Primitives";

export const metadata: Metadata = {
  title: "Auditor Roster",
  description:
    "Browse published T1–T4 security researchers with hourly, daily, and monthly USDC rate cards.",
};

export default function ListingsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Marketplace Directory"
        title="Verified auditor roster."
        titleMuted="Filter by tier, domain & rate."
        lead="Search by domain specialization, tier threshold, score floor, and service scope. Select any researcher to inspect their rate card and reserve a non-overlapping Base Sepolia escrow slot."
        layout="stacked"
        tone="surface"
        actions={
          <>
            <Link href="/bookings" className="vs-btn-secondary px-4 text-sm">
              Manage Bookings
            </Link>
            <Link href="/auditor" className="vs-btn px-4 text-sm">
              Publish Your Listing
              <Arrow size={13} />
            </Link>
          </>
        }
      />

      <Section tone="white" rules={false}>
        <MarketplaceFeed />
      </Section>
    </>
  );
}
