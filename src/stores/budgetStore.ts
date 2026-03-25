import { create } from "zustand";
import type { SQLiteDatabase } from "expo-sqlite";
import type {
  BudgetWithSpent,
  CreateBudgetInput,
  UpdateBudgetInput,
} from "@/src/types";
import * as budgetRepo from "@/src/db/repositories/budgetRepo";
import { getMonthRange } from "@/src/utils/date";
import { navigateMonth } from "@/src/utils/date";

interface BudgetState {
  budgets: BudgetWithSpent[];
  currentPeriod: Date;
  isLoading: boolean;
  error: string | null;
}

interface BudgetActions {
  loadBudgets: (db: SQLiteDatabase) => Promise<void>;
  addBudget: (db: SQLiteDatabase, input: CreateBudgetInput) => Promise<void>;
  updateBudget: (
    db: SQLiteDatabase,
    id: string,
    input: UpdateBudgetInput
  ) => Promise<void>;
  deleteBudget: (db: SQLiteDatabase, id: string) => Promise<void>;
  navigatePeriod: (direction: "prev" | "next") => void;
  setPeriod: (date: Date) => void;
  getTotalBudgeted: () => number;
  getTotalSpent: () => number;
}

export const useBudgetStore = create<BudgetState & BudgetActions>(
  (set, get) => ({
    budgets: [],
    currentPeriod: new Date(),
    isLoading: false,
    error: null,

    loadBudgets: async (db) => {
      set({ isLoading: true, error: null });
      try {
        const { currentPeriod } = get();
        const { start, end } = getMonthRange(currentPeriod);
        const budgets = await budgetRepo.getAllWithSpent(db, start, end);
        set({ budgets, isLoading: false });
      } catch (e) {
        set({ error: (e as Error).message, isLoading: false });
      }
    },

    addBudget: async (db, input) => {
      await budgetRepo.createBudget(db, input);
      await get().loadBudgets(db);
    },

    updateBudget: async (db, id, input) => {
      await budgetRepo.updateBudget(db, id, input);
      await get().loadBudgets(db);
    },

    deleteBudget: async (db, id) => {
      await budgetRepo.deleteBudget(db, id);
      set((state) => ({
        budgets: state.budgets.filter((b) => b.id !== id),
      }));
    },

    navigatePeriod: (direction) => {
      set((state) => ({
        currentPeriod: navigateMonth(state.currentPeriod, direction),
      }));
    },

    setPeriod: (date) => {
      set({ currentPeriod: date });
    },

    getTotalBudgeted: () => {
      return get().budgets.reduce(
        (sum, b) => sum + b.amount + b.rollover_amount,
        0
      );
    },

    getTotalSpent: () => {
      return get().budgets.reduce((sum, b) => sum + b.spent, 0);
    },
  })
);
