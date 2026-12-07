import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/api", () => ({
  rentalApi: {
    getListing: vi.fn().mockRejectedValue(new Error("Offline")),
  },
  protocolsApi: {
    list: vi.fn().mockResolvedValue([]),
  },
}));

import { ListingDossierView } from "./ListingDossierView";

describe("ListingDossierView", () => {
  it("falls back gracefully to sample preview dossier and computes slot pricing", async () => {
    render(<ListingDossierView listingId="11111111-1111-4111-8111-111111111101" />);
    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: /Lead Invariant Architect & EVM Precision Hunter/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Sample Preview Listing/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulate Slot Reservation/i)).toBeInTheDocument();
  });
});
