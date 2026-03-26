import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { GoalCard } from "@/src/components/goals/GoalCard";
import type { Goal } from "@/src/types";

jest.mock("react-native-svg", () => {
  const RN = require("react-native");
  const mockComponent = (name: string) => {
    const C = (props: Record<string, unknown>) => {
      return RN.createElement
        ? RN.createElement(RN.View, { testID: name, ...props })
        : null;
    };
    C.displayName = name;
    return C;
  };
  return {
    __esModule: true,
    default: mockComponent("svg"),
    Circle: mockComponent("circle"),
  };
});

const mockGoal: Goal = {
  id: "goal-1",
  name: "Emergency Fund",
  target_amount: 10000,
  current_amount: 5000,
  target_date: "2026-12-31",
  account_id: null,
  icon: "flag",
  color: "#F97316",
  created_at: "2026-01-01T00:00:00.000Z",
};

describe("GoalCard", () => {
  it("renders goal name", () => {
    render(<GoalCard goal={mockGoal} />);
    expect(screen.getByText("Emergency Fund")).toBeTruthy();
  });

  it("renders progress percentage", () => {
    render(<GoalCard goal={mockGoal} />);
    expect(screen.getByText("50%")).toBeTruthy();
  });

  it("renders amount text", () => {
    render(<GoalCard goal={mockGoal} />);
    expect(screen.getByText(/5K/)).toBeTruthy();
    expect(screen.getByText(/10K/)).toBeTruthy();
  });

  it("shows completed badge when goal is reached", () => {
    const completedGoal = {
      ...mockGoal,
      current_amount: 10000,
    };
    render(<GoalCard goal={completedGoal} />);
    expect(screen.getByText("Completed!")).toBeTruthy();
  });

  it("shows completed badge when goal is exceeded", () => {
    const exceededGoal = {
      ...mockGoal,
      current_amount: 15000,
    };
    render(<GoalCard goal={exceededGoal} />);
    expect(screen.getByText("Completed!")).toBeTruthy();
  });

  it("calls onPress when pressed", () => {
    const onPress = jest.fn();
    render(<GoalCard goal={mockGoal} onPress={onPress} />);
    fireEvent.press(screen.getByText("Emergency Fund"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("handles goal with no optional fields", () => {
    const minimalGoal: Goal = {
      ...mockGoal,
      target_date: null,
      account_id: null,
      icon: null,
      color: null,
    };
    render(<GoalCard goal={minimalGoal} />);
    expect(screen.getByText("Emergency Fund")).toBeTruthy();
    expect(screen.getByText("50%")).toBeTruthy();
  });

  it("handles zero target amount gracefully", () => {
    const zeroGoal = {
      ...mockGoal,
      target_amount: 0,
      current_amount: 0,
    };
    render(<GoalCard goal={zeroGoal} />);
    // 0/0 is treated as completed (current_amount >= target_amount)
    expect(screen.getByText("Completed!")).toBeTruthy();
  });
});
