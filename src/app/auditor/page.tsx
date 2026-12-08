import type { Metadata } from "next";
import Link from "next/link";
import { AuditorStudioView } from "@/components/rental/AuditorStudioView";
import { Arrow, PageHeader, Section } from "@/components/ui/Primitives";

export const metadata: Metadata = {
  title: "Auditor Studio",
  description:
    "Publish availability listings, configure hourly/daily/monthly USDC rate cards, and manage live visibility.",
};

export default function AuditorPage() {
  return (
    <>
      <PageHeader
        eyebrow="Researcher Availability"
        title="Auditor listing studio."
        titleMuted="Rate cards & live visibility."
        lead="Researchers meeting the Proof of Audits tier gate (score >= 50) can publish service availability, preview their live marketplace card, and update rate cards for future bookings."
        layout="stacked"
        tone="surface"
        actions={
          <>
            <Link href="/listings" className="vs-btn-secondary px-4 text-sm">
              View Public Roster
            </Link>
            <Link href="/bookings" className="vs-btn px-4 text-sm">
              Deliver Active Bookings
              <Arrow size={13} />
            </Link>
          </>
        }
      />

      <Section tone="white" rules={false}>
        <AuditorStudioView />
      </Section>
    </>
  );
}
