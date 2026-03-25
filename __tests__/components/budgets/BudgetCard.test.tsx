import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { BudgetCard } from "@/src/components/budgets/BudgetCard";
import type { BudgetWithSpent } from "@/src/types";

const mockBudget: BudgetWithSpent = {
  id: "budget-1",
  category_id: "cat-1",
  amount: 500,
  period: "monthly",
  rollover: 0,
  start_date: "2026-03-01",
  created_at: "2026-03-01T00:00:00.000Z",
  spent: 200,
  remaining: 300,
  percentage: 0.4,
  rollover_amount: 0,
  category_name: "Food & Dining",
  category_icon: "restaurant",
};

describe("BudgetCard", () => {
  it("renders category name", () => {
    render(<BudgetCard budget={mockBudget} />);
    expect(screen.getByText("Food & Dining")).toBeTruthy();
  });

  it("renders remaining amount", () => {
    render(<BudgetCard budget={mockBudget} />);
    expect(screen.getByText("$300.00 left")).toBeTruthy();
  });

  it("renders spent of total text", () => {
    render(<BudgetCard budget={mockBudget} />);
    expect(screen.getByText(/\$200\.00 of \$500\.00/)).toBeTruthy();
  });

  it("shows over budget text when overspent", () => {
    const overBudget: BudgetWithSpent = {
      ...mockBudget,
      spent: 600,
      remaining: -100,
      percentage: 1.2,
    };
    render(<BudgetCard budget={overBudget} />);
    expect(screen.getByText("$100.00 over")).toBeTruthy();
  });

  it("shows rollover badge when rollover amount exists", () => {
    const withRollover: BudgetWithSpent = {
      ...mockBudget,
      rollover: 1,
      rollover_amount: 75,
    };
    render(<BudgetCard budget={withRollover} />);
    expect(screen.getByText(/\+\$75\.00 rollover/)).toBeTruthy();
  });

  it("does not show rollover badge when rollover is 0", () => {
    render(<BudgetCard budget={mockBudget} />);
    expect(screen.queryByText(/rollover/)).toBeNull();
  });

  it("calls onPress when pressed", () => {
    const onPress = jest.fn();
    render(<BudgetCard budget={mockBudget} onPress={onPress} />);
    fireEvent.press(screen.getByText("Food & Dining"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
