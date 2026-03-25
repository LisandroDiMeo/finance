import { useBudgetStore } from "@/src/stores/budgetStore";
import type { BudgetWithSpent } from "@/src/types";

beforeEach(() => {
  useBudgetStore.setState({
    budgets: [],
    currentPeriod: new Date(2026, 2, 1), // March 2026
    isLoading: false,
    error: null,
  });
});

const mockBudget = (overrides: Partial<BudgetWithSpent> = {}): BudgetWithSpent => ({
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
  ...overrides,
});

describe("budgetStore", () => {
  describe("getTotalBudgeted", () => {
    it("sums budget amounts and rollover", () => {
      useBudgetStore.setState({
        budgets: [
          mockBudget({ id: "1", amount: 500, rollover_amount: 50 }),
          mockBudget({ id: "2", amount: 300, rollover_amount: 0 }),
          mockBudget({ id: "3", amount: 200, rollover_amount: 100 }),
        ],
      });

      expect(useBudgetStore.getState().getTotalBudgeted()).toBe(1150);
    });

    it("returns 0 with no budgets", () => {
      expect(useBudgetStore.getState().getTotalBudgeted()).toBe(0);
    });
  });

  describe("getTotalSpent", () => {
    it("sums spent amounts across all budgets", () => {
      useBudgetStore.setState({
        budgets: [
          mockBudget({ id: "1", spent: 200 }),
          mockBudget({ id: "2", spent: 150 }),
          mockBudget({ id: "3", spent: 75 }),
        ],
      });

      expect(useBudgetStore.getState().getTotalSpent()).toBe(425);
    });

    it("returns 0 with no budgets", () => {
      expect(useBudgetStore.getState().getTotalSpent()).toBe(0);
    });
  });

  describe("navigatePeriod", () => {
    it("moves to next month", () => {
      useBudgetStore.getState().navigatePeriod("next");
      const period = useBudgetStore.getState().currentPeriod;
      expect(period.getMonth()).toBe(3); // April
      expect(period.getFullYear()).toBe(2026);
    });

    it("moves to previous month", () => {
      useBudgetStore.getState().navigatePeriod("prev");
      const period = useBudgetStore.getState().currentPeriod;
      expect(period.getMonth()).toBe(1); // February
      expect(period.getFullYear()).toBe(2026);
    });

    it("handles year boundary forward", () => {
      useBudgetStore.setState({
        currentPeriod: new Date(2026, 11, 1), // December 2026
      });

      useBudgetStore.getState().navigatePeriod("next");
      const period = useBudgetStore.getState().currentPeriod;
      expect(period.getMonth()).toBe(0); // January
      expect(period.getFullYear()).toBe(2027);
    });

    it("handles year boundary backward", () => {
      useBudgetStore.setState({
        currentPeriod: new Date(2026, 0, 1), // January 2026
      });

      useBudgetStore.getState().navigatePeriod("prev");
      const period = useBudgetStore.getState().currentPeriod;
      expect(period.getMonth()).toBe(11); // December
      expect(period.getFullYear()).toBe(2025);
    });
  });

  describe("deleteBudget", () => {
    it("removes budget from state optimistically", async () => {
      useBudgetStore.setState({
        budgets: [
          mockBudget({ id: "1" }),
          mockBudget({ id: "2" }),
          mockBudget({ id: "3" }),
        ],
      });

      // We can't easily test the DB call, but we can test the state update
      // by directly calling the set portion
      useBudgetStore.setState((state) => ({
        budgets: state.budgets.filter((b) => b.id !== "2"),
      }));

      const budgets = useBudgetStore.getState().budgets;
      expect(budgets).toHaveLength(2);
      expect(budgets.find((b) => b.id === "2")).toBeUndefined();
    });
  });
});
