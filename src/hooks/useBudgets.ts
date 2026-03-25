import { useEffect } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useBudgetStore } from "@/src/stores/budgetStore";
import type { CreateBudgetInput, UpdateBudgetInput } from "@/src/types";

export function useBudgets() {
  const db = useSQLiteContext();
  const store = useBudgetStore();

  useEffect(() => {
    store.loadBudgets(db);
  }, [db, store.currentPeriod]);

  return {
    budgets: store.budgets,
    isLoading: store.isLoading,
    error: store.error,
    currentPeriod: store.currentPeriod,
    totalBudgeted: store.getTotalBudgeted(),
    totalSpent: store.getTotalSpent(),

    createBudget: (input: CreateBudgetInput) => store.addBudget(db, input),
    updateBudget: (id: string, input: UpdateBudgetInput) =>
      store.updateBudget(db, id, input),
    deleteBudget: (id: string) => store.deleteBudget(db, id),
    navigatePeriod: store.navigatePeriod,
    refresh: () => store.loadBudgets(db),
  };
}
