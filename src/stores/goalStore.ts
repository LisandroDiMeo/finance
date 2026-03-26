import { create } from "zustand";
import type { SQLiteDatabase } from "expo-sqlite";
import type { Goal, CreateGoalInput, UpdateGoalInput } from "@/src/types";
import * as goalRepo from "@/src/db/repositories/goalRepo";
import { useTransactionStore } from "./transactionStore";
import { useAccountStore } from "./accountStore";

interface GoalState {
  goals: Goal[];
  isLoading: boolean;
  error: string | null;
}

interface GoalActions {
  loadGoals: (db: SQLiteDatabase) => Promise<void>;
  addGoal: (db: SQLiteDatabase, input: CreateGoalInput) => Promise<Goal>;
  updateGoal: (db: SQLiteDatabase, id: string, input: UpdateGoalInput) => Promise<Goal>;
  deleteGoal: (db: SQLiteDatabase, id: string) => Promise<void>;
  contributeFunds: (db: SQLiteDatabase, id: string, amount: number) => Promise<Goal>;
  withdrawFunds: (db: SQLiteDatabase, id: string, amount: number) => Promise<Goal>;
  getCompletedGoals: () => Goal[];
  getActiveGoals: () => Goal[];
  getTotalSaved: () => number;
}

export const useGoalStore = create<GoalState & GoalActions>(
  (set, get) => ({
    goals: [],
    isLoading: false,
    error: null,

    loadGoals: async (db) => {
      set({ isLoading: true, error: null });
      try {
        const goals = await goalRepo.getAllGoals(db);
        set({ goals, isLoading: false });
      } catch (e) {
        set({ error: (e as Error).message, isLoading: false });
      }
    },

    addGoal: async (db, input) => {
      const goal = await goalRepo.createGoal(db, input);
      set((state) => ({ goals: [goal, ...state.goals] }));
      return goal;
    },

    updateGoal: async (db, id, input) => {
      const updated = await goalRepo.updateGoal(db, id, input);
      set((state) => ({
        goals: state.goals.map((g) => (g.id === id ? updated : g)),
      }));
      return updated;
    },

    deleteGoal: async (db, id) => {
      await goalRepo.deleteGoal(db, id);
      set((state) => ({
        goals: state.goals.filter((g) => g.id !== id),
      }));
    },

    contributeFunds: async (db, id, amount) => {
      const updated = await goalRepo.addFunds(db, id, amount);
      set((state) => ({
        goals: state.goals.map((g) => (g.id === id ? updated : g)),
      }));
      if (updated.account_id) {
        await useAccountStore.getState().loadAccounts(db);
        await useTransactionStore.getState().loadTransactions(db);
      }
      return updated;
    },

    withdrawFunds: async (db, id, amount) => {
      const updated = await goalRepo.withdrawFunds(db, id, amount);
      set((state) => ({
        goals: state.goals.map((g) => (g.id === id ? updated : g)),
      }));
      if (updated.account_id) {
        await useAccountStore.getState().loadAccounts(db);
        await useTransactionStore.getState().loadTransactions(db);
      }
      return updated;
    },

    getCompletedGoals: () => {
      return get().goals.filter((g) => g.current_amount >= g.target_amount);
    },

    getActiveGoals: () => {
      return get().goals.filter((g) => g.current_amount < g.target_amount);
    },

    getTotalSaved: () => {
      return get().goals.reduce((sum, g) => sum + g.current_amount, 0);
    },
  })
);
