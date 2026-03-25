import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { TransactionItem } from "@/src/components/transactions/TransactionItem";
import type { TransactionWithDetails } from "@/src/types";

const baseTransaction: TransactionWithDetails = {
  id: "txn-1",
  account_id: "acc-1",
  category_id: "cat-1",
  amount: 42.5,
  type: "expense",
  description: "Coffee Shop",
  notes: null,
  date: "2026-03-15",
  is_recurring: 0,
  recurring_id: null,
  created_at: "2026-03-15T10:00:00.000Z",
  updated_at: "2026-03-15T10:00:00.000Z",
  account_name: "Checking",
  category_name: "Food & Dining",
  category_icon: "restaurant",
  tags: [],
};

describe("TransactionItem", () => {
  it("renders description", () => {
    render(<TransactionItem transaction={baseTransaction} />);
    expect(screen.getByText("Coffee Shop")).toBeTruthy();
  });

  it("renders category name", () => {
    render(<TransactionItem transaction={baseTransaction} />);
    expect(screen.getByText(/Food & Dining/)).toBeTruthy();
  });

  it("shows negative amount for expenses", () => {
    render(<TransactionItem transaction={baseTransaction} />);
    expect(screen.getByText("-$42.50")).toBeTruthy();
  });

  it("shows positive amount with + for income", () => {
    const income = { ...baseTransaction, type: "income" as const };
    render(<TransactionItem transaction={income} />);
    expect(screen.getByText("+$42.50")).toBeTruthy();
  });

  it("renders date in short format", () => {
    render(<TransactionItem transaction={baseTransaction} />);
    expect(screen.getByText(/Mar 15/)).toBeTruthy();
  });

  it("calls onPress when pressed", () => {
    const onPress = jest.fn();
    render(
      <TransactionItem transaction={baseTransaction} onPress={onPress} />
    );
    fireEvent.press(screen.getByText("Coffee Shop"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("falls back to category name when no description", () => {
    const noDesc = { ...baseTransaction, description: null };
    render(<TransactionItem transaction={noDesc} />);
    expect(screen.getByText("Food & Dining")).toBeTruthy();
  });
});
