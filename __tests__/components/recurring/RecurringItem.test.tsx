import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { RecurringItem } from "@/src/components/recurring/RecurringItem";
import type { RecurringTransaction } from "@/src/types";

const baseRecurring: RecurringTransaction = {
  id: "rec-1",
  account_id: "acc-1",
  category_id: "cat-1",
  amount: 15.99,
  type: "expense",
  description: "Netflix",
  frequency: "monthly",
  next_date: "2026-04-01",
  end_date: null,
  is_active: 1,
  created_at: "2026-01-01T00:00:00.000Z",
};

describe("RecurringItem", () => {
  it("renders description", () => {
    render(<RecurringItem recurring={baseRecurring} />);
    expect(screen.getByText("Netflix")).toBeTruthy();
  });

  it("renders frequency and next date", () => {
    render(<RecurringItem recurring={baseRecurring} />);
    expect(screen.getByText(/Monthly/)).toBeTruthy();
    expect(screen.getByText(/Apr 1/)).toBeTruthy();
  });

  it("shows expense amount with minus sign", () => {
    render(<RecurringItem recurring={baseRecurring} />);
    expect(screen.getByText("-$15.99")).toBeTruthy();
  });

  it("shows income amount with plus sign", () => {
    const income = { ...baseRecurring, type: "income" as const };
    render(<RecurringItem recurring={income} />);
    expect(screen.getByText("+$15.99")).toBeTruthy();
  });

  it("shows monthly equivalent", () => {
    render(<RecurringItem recurring={baseRecurring} />);
    expect(screen.getByText("$15.99/mo")).toBeTruthy();
  });

  it("calculates yearly monthly equivalent", () => {
    const yearly = { ...baseRecurring, frequency: "yearly" as const, amount: 120 };
    render(<RecurringItem recurring={yearly} />);
    expect(screen.getByText("$10.00/mo")).toBeTruthy();
  });

  it("calls onPress when pressed", () => {
    const onPress = jest.fn();
    render(<RecurringItem recurring={baseRecurring} onPress={onPress} />);
    fireEvent.press(screen.getByText("Netflix"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
