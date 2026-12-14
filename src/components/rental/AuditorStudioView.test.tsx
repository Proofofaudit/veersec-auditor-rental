import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuditorStudioView } from "./AuditorStudioView";

describe("AuditorStudioView", () => {
  it("renders tier gate banner and updates live card preview when rates change", () => {
    render(<AuditorStudioView />);
    expect(screen.getByText(/Auditor Verification Gate/i)).toBeInTheDocument();

    const dailyInput = screen.getByLabelText(/Daily \(USDC\)/i);
    fireEvent.change(dailyInput, { target: { value: "2400" } });
    expect(screen.getByText("2,400 USDC")).toBeInTheDocument();
  });
});
