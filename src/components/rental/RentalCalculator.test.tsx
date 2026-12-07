import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RentalCalculator } from "./RentalCalculator";

describe("RentalCalculator", () => {
  it("computes BigInt USDC totals across hourly, daily, and monthly bases", () => {
    render(<RentalCalculator />);
    expect(screen.getByTestId("calculator-total-usdc")).toHaveTextContent("7,500 USDC");

    fireEvent.click(screen.getByRole("button", { name: "hourly" }));
    expect(screen.getByTestId("calculator-total-usdc")).toHaveTextContent("1,600 USDC");

    fireEvent.click(screen.getByRole("button", { name: "monthly" }));
    expect(screen.getByTestId("calculator-total-usdc")).toHaveTextContent("28,000 USDC");
  });
});
