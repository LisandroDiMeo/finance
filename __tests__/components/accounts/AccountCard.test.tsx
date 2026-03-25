import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { AccountCard } from "@/src/components/accounts/AccountCard";
import type { Account } from "@/src/types";

const mockAccount: Account = {
  id: "acc-1",
  name: "Main Checking",
  type: "checking",
  balance: 5432.1,
  currency: "USD",
  color: "#F97316",
  icon: null,
  is_archived: 0,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

describe("AccountCard", () => {
  it("renders account name", () => {
    render(<AccountCard account={mockAccount} />);
    expect(screen.getByText("Main Checking")).toBeTruthy();
  });

  it("renders account type label", () => {
    render(<AccountCard account={mockAccount} />);
    expect(screen.getByText("Checking")).toBeTruthy();
  });

  it("renders formatted balance", () => {
    render(<AccountCard account={mockAccount} />);
    expect(screen.getByText("$5,432.10")).toBeTruthy();
  });

  it("shows negative balance for credit cards", () => {
    const ccAccount = { ...mockAccount, type: "credit_card" as const, balance: 1500 };
    render(<AccountCard account={ccAccount} />);
    expect(screen.getByText("-$1,500.00")).toBeTruthy();
  });

  it("calls onPress when pressed", () => {
    const onPress = jest.fn();
    render(<AccountCard account={mockAccount} onPress={onPress} />);
    fireEvent.press(screen.getByText("Main Checking"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
