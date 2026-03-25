import { useGoalStore } from "@/src/stores/goalStore";
import type { Goal } from "@/src/types";

beforeEach(() => {
  useGoalStore.setState({
    goals: [],
    isLoading: false,
    error: null,
  });
});

const mockGoal = (overrides: Partial<Goal> = {}): Goal => ({
  id: "goal-1",
  name: "Emergency Fund",
  target_amount: 10000,
  current_amount: 5000,
  target_date: "2026-12-31",
  account_id: null,
  icon: "flag",
  color: "#F97316",
  created_at: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

describe("goalStore", () => {
  describe("getCompletedGoals", () => {
    it("returns goals where current_amount >= target_amount", () => {
      useGoalStore.setState({
        goals: [
          mockGoal({ id: "1", current_amount: 10000, target_amount: 10000 }),
          mockGoal({ id: "2", current_amount: 5000, target_amount: 10000 }),
          mockGoal({ id: "3", current_amount: 15000, target_amount: 10000 }),
        ],
      });

      const completed = useGoalStore.getState().getCompletedGoals();
      expect(completed).toHaveLength(2);
      expect(completed.map((g) => g.id)).toEqual(["1", "3"]);
    });

    it("returns empty array when no goals completed", () => {
      useGoalStore.setState({
        goals: [mockGoal({ current_amount: 1000, target_amount: 10000 })],
      });

      expect(useGoalStore.getState().getCompletedGoals()).toHaveLength(0);
    });
  });

  describe("getActiveGoals", () => {
    it("returns goals where current_amount < target_amount", () => {
      useGoalStore.setState({
        goals: [
          mockGoal({ id: "1", current_amount: 10000, target_amount: 10000 }),
          mockGoal({ id: "2", current_amount: 5000, target_amount: 10000 }),
          mockGoal({ id: "3", current_amount: 100, target_amount: 500 }),
        ],
      });

      const active = useGoalStore.getState().getActiveGoals();
      expect(active).toHaveLength(2);
      expect(active.map((g) => g.id)).toEqual(["2", "3"]);
    });
  });

  describe("getTotalSaved", () => {
    it("sums current_amount across all goals", () => {
      useGoalStore.setState({
        goals: [
          mockGoal({ id: "1", current_amount: 5000 }),
          mockGoal({ id: "2", current_amount: 3000 }),
          mockGoal({ id: "3", current_amount: 1500 }),
        ],
      });

      expect(useGoalStore.getState().getTotalSaved()).toBe(9500);
    });

    it("returns 0 with no goals", () => {
      expect(useGoalStore.getState().getTotalSaved()).toBe(0);
    });
  });

  describe("state shape", () => {
    it("initializes with empty state", () => {
      const state = useGoalStore.getState();
      expect(state.goals).toEqual([]);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
