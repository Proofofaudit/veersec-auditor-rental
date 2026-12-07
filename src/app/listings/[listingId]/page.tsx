import type { Metadata } from "next";
import { ListingDossierView } from "@/components/rental/ListingDossierView";

export const metadata: Metadata = {
  title: "Auditor Dossier & Slot Checkout",
  description:
    "Inspect auditor specializations, USDC rate card, and reserve an escrow-backed engagement slot.",
};

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const { listingId } = await params;
  return <ListingDossierView listingId={listingId} />;
}
