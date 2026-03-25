import { create } from "zustand";
import type { SQLiteDatabase } from "expo-sqlite";
import type {
  TransactionWithDetails,
  CreateTransactionInput,
  UpdateTransactionInput,
  TransactionFilters,
} from "@/src/types";
import * as transactionRepo from "@/src/db/repositories/transactionRepo";

interface TransactionState {
  transactions: TransactionWithDetails[];
  filters: TransactionFilters;
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
}

interface TransactionActions {
  loadTransactions: (db: SQLiteDatabase, reset?: boolean) => Promise<void>;
  loadMore: (db: SQLiteDatabase) => Promise<void>;
  addTransaction: (
    db: SQLiteDatabase,
    input: CreateTransactionInput
  ) => Promise<void>;
  updateTransaction: (
    db: SQLiteDatabase,
    id: string,
    input: UpdateTransactionInput
  ) => Promise<void>;
  deleteTransaction: (db: SQLiteDatabase, id: string) => Promise<void>;
  setFilters: (filters: Partial<TransactionFilters>) => void;
  clearFilters: () => void;
}

const PAGE_SIZE = 50;

export const useTransactionStore = create<TransactionState & TransactionActions>(
  (set, get) => ({
    transactions: [],
    filters: {},
    isLoading: false,
    error: null,
    hasMore: true,

    loadTransactions: async (db, reset = true) => {
      set({ isLoading: true, error: null });
      try {
        const { filters } = get();
        const transactions = await transactionRepo.getAllTransactions(
          db,
          filters,
          PAGE_SIZE,
          0
        );
        set({
          transactions,
          isLoading: false,
          hasMore: transactions.length === PAGE_SIZE,
        });
      } catch (e) {
        set({ error: (e as Error).message, isLoading: false });
      }
    },

    loadMore: async (db) => {
      const { transactions, filters, hasMore, isLoading } = get();
      if (!hasMore || isLoading) return;

      set({ isLoading: true });
      try {
        const more = await transactionRepo.getAllTransactions(
          db,
          filters,
          PAGE_SIZE,
          transactions.length
        );
        set({
          transactions: [...transactions, ...more],
          isLoading: false,
          hasMore: more.length === PAGE_SIZE,
        });
      } catch (e) {
        set({ error: (e as Error).message, isLoading: false });
      }
    },

    addTransaction: async (db, input) => {
      await transactionRepo.createTransaction(db, input);
      // Reload to get proper joins
      await get().loadTransactions(db);
    },

    updateTransaction: async (db, id, input) => {
      await transactionRepo.updateTransaction(db, id, input);
      await get().loadTransactions(db);
    },

    deleteTransaction: async (db, id) => {
      await transactionRepo.deleteTransaction(db, id);
      set((state) => ({
        transactions: state.transactions.filter((t) => t.id !== id),
      }));
    },

    setFilters: (newFilters) => {
      set((state) => ({
        filters: { ...state.filters, ...newFilters },
      }));
    },

    clearFilters: () => {
      set({ filters: {} });
    },
  })
);
