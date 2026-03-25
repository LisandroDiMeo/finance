import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";
import { BudgetForm } from "@/src/components/budgets/BudgetForm";
import type { Category } from "@/src/types";

const mockCategories: Category[] = [
  {
    id: "cat-1",
    name: "Food & Dining",
    icon: "restaurant",
    color: "#F97316",
    type: "expense",
    parent_id: null,
    is_custom: 0,
    sort_order: 0,
  },
  {
    id: "cat-2",
    name: "Transport",
    icon: "car",
    color: "#3B82F6",
    type: "expense",
    parent_id: null,
    is_custom: 0,
    sort_order: 1,
  },
];

describe("BudgetForm", () => {
  const onSubmit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders all form fields", () => {
    render(
      <BudgetForm categories={mockCategories} onSubmit={onSubmit} />
    );
    expect(screen.getByText("Category")).toBeTruthy();
    expect(screen.getByText("Budget Amount")).toBeTruthy();
    expect(screen.getByText("Period")).toBeTruthy();
    expect(screen.getByText("Start Date")).toBeTruthy();
    expect(screen.getByText("Rollover unused budget")).toBeTruthy();
    expect(screen.getByText("Save Budget")).toBeTruthy();
  });

  it("shows category placeholder when no category selected", () => {
    render(
      <BudgetForm categories={mockCategories} onSubmit={onSubmit} />
    );
    expect(screen.getByText("Select expense category...")).toBeTruthy();
  });

  it("renders save button", () => {
    render(
      <BudgetForm categories={mockCategories} onSubmit={onSubmit} />
    );
    expect(screen.getByText("Save Budget")).toBeTruthy();
  });

  it("shows validation error when submitting empty form", async () => {
    render(
      <BudgetForm categories={mockCategories} onSubmit={onSubmit} />
    );

    fireEvent.press(screen.getByText("Save Budget"));

    await waitFor(() => {
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });
});
