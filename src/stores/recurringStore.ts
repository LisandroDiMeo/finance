import { create } from "zustand";
import type { SQLiteDatabase } from "expo-sqlite";
import type {
  RecurringTransaction,
  CreateRecurringInput,
  UpdateRecurringInput,
} from "@/src/types";
import * as recurringRepo from "@/src/db/repositories/recurringRepo";
import { todayISO } from "@/src/utils/date";
import { useTransactionStore } from "./transactionStore";
import { useAccountStore } from "./accountStore";

interface RecurringState {
  recurring: RecurringTransaction[];
  upcoming: RecurringTransaction[];
  monthlyTotal: { income: number; expense: number };
  isLoading: boolean;
  error: string | null;
  lastProcessed: string | null;
}

interface RecurringActions {
  loadRecurring: (db: SQLiteDatabase) => Promise<void>;
  loadUpcoming: (db: SQLiteDatabase, days?: number) => Promise<void>;
  loadMonthlyTotal: (db: SQLiteDatabase) => Promise<void>;
  addRecurring: (db: SQLiteDatabase, input: CreateRecurringInput) => Promise<void>;
  updateRecurring: (
    db: SQLiteDatabase,
    id: string,
    input: UpdateRecurringInput
  ) => Promise<void>;
  deleteRecurring: (db: SQLiteDatabase, id: string) => Promise<void>;
  deactivateRecurring: (db: SQLiteDatabase, id: string) => Promise<void>;
  processRecurring: (db: SQLiteDatabase, today: string) => Promise<number>;
}

export const useRecurringStore = create<RecurringState & RecurringActions>(
  (set, get) => ({
    recurring: [],
    upcoming: [],
    monthlyTotal: { income: 0, expense: 0 },
    isLoading: false,
    error: null,
    lastProcessed: null,

    loadRecurring: async (db) => {
      set({ isLoading: true, error: null });
      try {
        const recurring = await recurringRepo.getAllRecurring(db);
        set({ recurring, isLoading: false });
      } catch (e) {
        set({ error: (e as Error).message, isLoading: false });
      }
    },

    loadUpcoming: async (db, days = 30) => {
      try {
        const upcoming = await recurringRepo.getUpcoming(db, days);
        set({ upcoming });
      } catch (e) {
        set({ error: (e as Error).message });
      }
    },

    loadMonthlyTotal: async (db) => {
      try {
        const monthlyTotal = await recurringRepo.getMonthlyRecurringTotal(db);
        set({ monthlyTotal });
      } catch (e) {
        set({ error: (e as Error).message });
      }
    },

    addRecurring: async (db, input) => {
      await recurringRepo.createRecurring(db, input);
      // Process immediately so rules with next_date <= today materialize now
      await get().processRecurring(db, todayISO());
      await get().loadRecurring(db);
      await get().loadUpcoming(db);
      await get().loadMonthlyTotal(db);
    },

    updateRecurring: async (db, id, input) => {
      await recurringRepo.updateRecurring(db, id, input);
      await get().loadRecurring(db);
      await get().loadUpcoming(db);
      await get().loadMonthlyTotal(db);
    },

    deleteRecurring: async (db, id) => {
      await recurringRepo.deleteRecurring(db, id);
      set((state) => ({
        recurring: state.recurring.filter((r) => r.id !== id),
      }));
      await get().loadUpcoming(db);
      await get().loadMonthlyTotal(db);
    },

    deactivateRecurring: async (db, id) => {
      await recurringRepo.deactivateRecurring(db, id);
      await get().loadRecurring(db);
      await get().loadUpcoming(db);
      await get().loadMonthlyTotal(db);
    },

    processRecurring: async (db, today) => {
      const count = await recurringRepo.processRecurring(db, today);
      set({ lastProcessed: today });

      if (count > 0) {
        // Reload everything since new transactions were created
        await get().loadRecurring(db);
        await get().loadUpcoming(db);
        await get().loadMonthlyTotal(db);
        // Sync transaction and account stores
        await useTransactionStore.getState().loadTransactions(db);
        await useAccountStore.getState().loadAccounts(db);
      }

      return count;
    },
  })
);
