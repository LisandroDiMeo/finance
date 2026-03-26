import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { ContributionModal } from "@/src/components/goals/ContributionModal";
import type { Goal } from "@/src/types";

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

const defaultProps = {
  visible: true,
  onClose: jest.fn(),
  goal: mockGoal,
  onContribute: jest.fn().mockResolvedValue(undefined),
  onWithdraw: jest.fn().mockResolvedValue(undefined),
};

describe("ContributionModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders modal title", () => {
    render(<ContributionModal {...defaultProps} />);
    expect(screen.getByText("Contribute to Goal")).toBeTruthy();
  });

  it("renders add/withdraw toggle", () => {
    render(<ContributionModal {...defaultProps} />);
    expect(screen.getAllByText("Add Funds").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Withdraw")).toBeTruthy();
  });

  it("renders quick amount chips", () => {
    render(<ContributionModal {...defaultProps} />);
    expect(screen.getByText("$10")).toBeTruthy();
    expect(screen.getByText("$25")).toBeTruthy();
    expect(screen.getByText("$50")).toBeTruthy();
    expect(screen.getByText("$100")).toBeTruthy();
    expect(screen.getByText("$500")).toBeTruthy();
  });

  it("selects quick amount chip value", () => {
    render(<ContributionModal {...defaultProps} />);
    fireEvent.press(screen.getByText("$100"));
    // The projected balance section should appear
    expect(screen.getByText("Current")).toBeTruthy();
    expect(screen.getByText("After")).toBeTruthy();
  });

  it("does not render when not visible", () => {
    render(<ContributionModal {...defaultProps} visible={false} />);
    expect(screen.queryByText("Contribute to Goal")).toBeNull();
  });

  it("shows amount label", () => {
    render(<ContributionModal {...defaultProps} />);
    expect(screen.getByText("Amount")).toBeTruthy();
  });

  it("opens in withdraw mode when initialMode is withdraw", () => {
    render(<ContributionModal {...defaultProps} initialMode="withdraw" />);
    // Withdraw button text should appear with its styling (active state)
    expect(screen.getByText("Withdraw")).toBeTruthy();
    // The confirm button should show "Withdraw Funds" (not "Add Funds")
    expect(screen.getByText("Withdraw Funds")).toBeTruthy();
  });

  it("defaults to add mode when no initialMode", () => {
    render(<ContributionModal {...defaultProps} />);
    expect(screen.getAllByText(/Add Funds/).length).toBeGreaterThanOrEqual(1);
  });

  it("switches mode and clears state when toggling", () => {
    render(<ContributionModal {...defaultProps} />);
    // Select a quick amount
    fireEvent.press(screen.getByText("$100"));
    expect(screen.getByText("Current")).toBeTruthy();

    // Switch to withdraw mode — amount should reset
    fireEvent.press(screen.getByText("Withdraw"));
    // Projected balance should not show (amount was cleared)
    expect(screen.queryByText("Current")).toBeNull();
  });
});
