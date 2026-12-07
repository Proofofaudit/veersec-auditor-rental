import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api", () => ({
  rentalApi: {
    listListings: vi.fn().mockResolvedValue({ listings: [], total: 0 }),
  },
}));

import HomePage from "./page";

describe("VeerSec Auditor Rental HomePage", () => {
  it("renders Auditor Rental hero, stages, estimator, and excludes ETHSecurity Intelligence copy", async () => {
    const { container } = render(<HomePage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Vetted security talent booked by/i }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/No auditors are published publicly yet\./i),
    ).toBeInTheDocument();
    expect(screen.getByText("Pending escrow")).toBeInTheDocument();
    expect(screen.getByText("Admin review")).toBeInTheDocument();

    const text = container.textContent ?? "";
    expect(text).not.toMatch(/TheDAO|ETHSecurity Intelligence|55 ballot initiatives/i);
  });
});
