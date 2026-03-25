import { useEffect } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useGoalStore } from "@/src/stores/goalStore";
import type { CreateGoalInput, UpdateGoalInput } from "@/src/types";

export function useGoals() {
  const db = useSQLiteContext();
  const store = useGoalStore();

  useEffect(() => {
    store.loadGoals(db);
  }, [db]);

  return {
    goals: store.goals,
    isLoading: store.isLoading,
    error: store.error,
    completedGoals: store.getCompletedGoals(),
    activeGoals: store.getActiveGoals(),
    totalSaved: store.getTotalSaved(),

    createGoal: (input: CreateGoalInput) => store.addGoal(db, input),
    updateGoal: (id: string, input: UpdateGoalInput) =>
      store.updateGoal(db, id, input),
    deleteGoal: (id: string) => store.deleteGoal(db, id),
    contributeFunds: (id: string, amount: number) =>
      store.contributeFunds(db, id, amount),
    withdrawFunds: (id: string, amount: number) =>
      store.withdrawFunds(db, id, amount),
    refresh: () => store.loadGoals(db),
  };
}
