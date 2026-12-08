import type { Metadata } from "next";
import Link from "next/link";
import { BookingsWorkspace } from "@/components/rental/BookingsWorkspace";
import { Arrow, PageHeader, Section } from "@/components/ui/Primitives";

export const metadata: Metadata = {
  title: "Bookings & Escrow Ledger",
  description:
    "Fund Base Sepolia escrow, submit proof-of-delivery tx hashes, accept or dispute deliveries, and submit ratings.",
};

export default function BookingsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Escrow Settlement Console"
        title="Bookings & escrow ledger."
        titleMuted="Base Sepolia state tracking."
        lead="Track slot reservations, verify Base Sepolia (84532) chain events into held escrow, submit proof of delivery, and settle funds across Protocol, Auditor, and Admin roles."
        layout="stacked"
        tone="surface"
        actions={
          <Link href="/listings" className="vs-btn px-4 text-sm">
            Reserve Another Slot
            <Arrow size={13} />
          </Link>
        }
      />

      <Section tone="white" rules={false}>
        <BookingsWorkspace />
      </Section>
    </>
  );
}
