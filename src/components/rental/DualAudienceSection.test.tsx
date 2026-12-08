import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DualAudienceSection } from "./DualAudienceSection";

describe("DualAudienceSection", () => {
  it("toggles between Protocols and Auditors perspectives and shows comparison table", () => {
    render(<DualAudienceSection />);
    expect(screen.getByText(/2-minute checkout, zero RFP drag/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /For Auditors/i }));
    expect(screen.getByText(/Upfront funded escrow before work starts/i)).toBeInTheDocument();
    expect(screen.getByText(/Core bug-finding tier stays isolated/i)).toBeInTheDocument();

    expect(
      screen.getByText(/Traditional audit retainers vs\. VeerSec Auditor Rental/i),
    ).toBeInTheDocument();
  });
});
