import { useEffect } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useTransactionStore } from "@/src/stores/transactionStore";
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
  TransactionFilters,
} from "@/src/types";

export function useTransactions() {
  const db = useSQLiteContext();
  const store = useTransactionStore();

  useEffect(() => {
    store.loadTransactions(db);
  }, [db, store.filters]);

  return {
    transactions: store.transactions,
    isLoading: store.isLoading,
    error: store.error,
    hasMore: store.hasMore,
    filters: store.filters,

    createTransaction: (input: CreateTransactionInput) =>
      store.addTransaction(db, input),
    updateTransaction: (id: string, input: UpdateTransactionInput) =>
      store.updateTransaction(db, id, input),
    deleteTransaction: (id: string) => store.deleteTransaction(db, id),
    loadMore: () => store.loadMore(db),
    setFilters: (filters: Partial<TransactionFilters>) =>
      store.setFilters(filters),
    clearFilters: () => store.clearFilters(),
    refresh: () => store.loadTransactions(db),
  };
}
