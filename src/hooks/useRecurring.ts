import { useEffect } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useRecurringStore } from "@/src/stores/recurringStore";
import { todayISO } from "@/src/utils/date";
import type { CreateRecurringInput, UpdateRecurringInput } from "@/src/types";

export function useRecurring() {
  const db = useSQLiteContext();
  const store = useRecurringStore();

  useEffect(() => {
    store.loadRecurring(db);
    store.loadUpcoming(db);
    store.loadMonthlyTotal(db);
  }, [db]);

  return {
    recurring: store.recurring,
    upcoming: store.upcoming,
    monthlyTotal: store.monthlyTotal,
    isLoading: store.isLoading,
    error: store.error,

    createRecurring: (input: CreateRecurringInput) =>
      store.addRecurring(db, input),
    updateRecurring: (id: string, input: UpdateRecurringInput) =>
      store.updateRecurring(db, id, input),
    deleteRecurring: (id: string) => store.deleteRecurring(db, id),
    deactivateRecurring: (id: string) => store.deactivateRecurring(db, id),
    refresh: () => store.loadRecurring(db),
  };
}

export function useRecurringProcessor() {
  const db = useSQLiteContext();
  const { lastProcessed, processRecurring } = useRecurringStore();

  useEffect(() => {
    const today = todayISO();
    if (lastProcessed !== today) {
      processRecurring(db, today);
    }
  }, [db]);
}
