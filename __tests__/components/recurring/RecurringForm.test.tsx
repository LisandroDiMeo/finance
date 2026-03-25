import React from "react";
import { render, screen } from "@testing-library/react-native";
import { RecurringForm } from "@/src/components/recurring/RecurringForm";
import type { Account, Category } from "@/src/types";

const mockAccounts: Account[] = [
  {
    id: "acc-1",
    name: "Checking",
    type: "checking",
    balance: 5000,
    currency: "USD",
    color: "#F97316",
    icon: null,
    is_archived: 0,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

const mockCategories: Category[] = [
  {
    id: "cat-1",
    name: "Entertainment",
    icon: "game-controller",
    color: "#8B5CF6",
    type: "expense",
    parent_id: null,
    is_custom: 0,
    sort_order: 0,
  },
];

describe("RecurringForm", () => {
  it("renders type toggle buttons", () => {
    render(
      <RecurringForm
        accounts={mockAccounts}
        categories={mockCategories}
        onSubmit={jest.fn()}
      />
    );
    expect(screen.getByText("Expense")).toBeTruthy();
    expect(screen.getByText("Income")).toBeTruthy();
  });

  it("renders amount input", () => {
    render(
      <RecurringForm
        accounts={mockAccounts}
        categories={mockCategories}
        onSubmit={jest.fn()}
      />
    );
    expect(screen.getByText("Amount")).toBeTruthy();
  });

  it("renders description input", () => {
    render(
      <RecurringForm
        accounts={mockAccounts}
        categories={mockCategories}
        onSubmit={jest.fn()}
      />
    );
    expect(screen.getByText("Description")).toBeTruthy();
  });

  it("renders frequency selector", () => {
    render(
      <RecurringForm
        accounts={mockAccounts}
        categories={mockCategories}
        onSubmit={jest.fn()}
      />
    );
    expect(screen.getByText("Frequency")).toBeTruthy();
  });

  it("renders start date input", () => {
    render(
      <RecurringForm
        accounts={mockAccounts}
        categories={mockCategories}
        onSubmit={jest.fn()}
      />
    );
    expect(screen.getByText("Start Date")).toBeTruthy();
  });

  it("renders end date input", () => {
    render(
      <RecurringForm
        accounts={mockAccounts}
        categories={mockCategories}
        onSubmit={jest.fn()}
      />
    );
    expect(screen.getByText("End Date (optional)")).toBeTruthy();
  });

  it("renders save button", () => {
    render(
      <RecurringForm
        accounts={mockAccounts}
        categories={mockCategories}
        onSubmit={jest.fn()}
      />
    );
    expect(screen.getByText("Save Recurring")).toBeTruthy();
  });

  it("renders update button when initialValues provided", () => {
    render(
      <RecurringForm
        accounts={mockAccounts}
        categories={mockCategories}
        onSubmit={jest.fn()}
        initialValues={{ description: "Netflix", amount: 15.99 }}
      />
    );
    expect(screen.getByText("Update Recurring")).toBeTruthy();
  });
});
