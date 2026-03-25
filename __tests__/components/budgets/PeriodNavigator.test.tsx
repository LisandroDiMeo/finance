import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { PeriodNavigator } from "@/src/components/budgets/PeriodNavigator";

describe("PeriodNavigator", () => {
  const defaultProps = {
    currentDate: new Date(2026, 2, 15), // March 15, 2026
    onPrevious: jest.fn(),
    onNext: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the current month and year", () => {
    render(<PeriodNavigator {...defaultProps} />);
    expect(screen.getByText("March 2026")).toBeTruthy();
  });

  it("calls onPrevious when left arrow is pressed", () => {
    render(<PeriodNavigator {...defaultProps} />);
    fireEvent.press(screen.getByLabelText("Previous period"));
    expect(defaultProps.onPrevious).toHaveBeenCalledTimes(1);
  });

  it("calls onNext when right arrow is pressed", () => {
    render(<PeriodNavigator {...defaultProps} />);
    fireEvent.press(screen.getByLabelText("Next period"));
    expect(defaultProps.onNext).toHaveBeenCalledTimes(1);
  });

  it("renders different months correctly", () => {
    render(
      <PeriodNavigator
        {...defaultProps}
        currentDate={new Date(2025, 11, 1)} // December 2025
      />
    );
    expect(screen.getByText("December 2025")).toBeTruthy();
  });
});
