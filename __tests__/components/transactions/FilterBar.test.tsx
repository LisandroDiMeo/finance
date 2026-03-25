import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { FilterBar } from "@/src/components/transactions/FilterBar";

describe("FilterBar", () => {
  const onFilterChange = jest.fn();
  const onClearAll = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders all type filter chips", () => {
    render(
      <FilterBar
        filters={{}}
        onFilterChange={onFilterChange}
        onClearAll={onClearAll}
      />
    );
    expect(screen.getByText("Income")).toBeTruthy();
    expect(screen.getByText("Expense")).toBeTruthy();
    expect(screen.getByText("Transfer")).toBeTruthy();
  });

  it("toggles type filter on press", () => {
    render(
      <FilterBar
        filters={{}}
        onFilterChange={onFilterChange}
        onClearAll={onClearAll}
      />
    );
    fireEvent.press(screen.getByText("Expense"));
    expect(onFilterChange).toHaveBeenCalledWith({ type: "expense" });
  });

  it("untoggles active type filter", () => {
    render(
      <FilterBar
        filters={{ type: "expense" }}
        onFilterChange={onFilterChange}
        onClearAll={onClearAll}
      />
    );
    fireEvent.press(screen.getByText("Expense"));
    expect(onFilterChange).toHaveBeenCalledWith({ type: undefined });
  });

  it("shows clear button when filters are active", () => {
    render(
      <FilterBar
        filters={{ type: "income" }}
        onFilterChange={onFilterChange}
        onClearAll={onClearAll}
      />
    );
    expect(screen.getByText("Clear")).toBeTruthy();
  });

  it("calls onClearAll when clear is pressed", () => {
    render(
      <FilterBar
        filters={{ type: "income" }}
        onFilterChange={onFilterChange}
        onClearAll={onClearAll}
      />
    );
    fireEvent.press(screen.getByText("Clear"));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it("does not show clear button when no filters active", () => {
    render(
      <FilterBar
        filters={{}}
        onFilterChange={onFilterChange}
        onClearAll={onClearAll}
      />
    );
    expect(screen.queryByText("Clear")).toBeNull();
  });
});
