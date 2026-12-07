import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api", () => ({
  rentalApi: {
    listListings: vi.fn().mockResolvedValue({ listings: [], total: 0 }),
  },
}));

import HomePage from "./page";

describe("VeerSec Auditor Rental HomePage", () => {
  it("renders Auditor Rental hero, dual audience tabs, roster, and excludes ETHSecurity Intelligence copy", async () => {
    const { container } = render(<HomePage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Book vetted auditors on/i }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/No researchers have published live slots yet\./i),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /For Protocols/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /For Auditors/i })).toBeInTheDocument();
    expect(screen.getByText(/01 · Pending escrow/i)).toBeInTheDocument();

    const text = container.textContent ?? "";
    expect(text).not.toMatch(/TheDAO|ETHSecurity Intelligence|55 ballot initiatives/i);
  });
});
