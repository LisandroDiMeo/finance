import { useEffect } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useAccountStore } from "@/src/stores/accountStore";
import type { CreateAccountInput, UpdateAccountInput } from "@/src/types";

export function useAccounts() {
  const db = useSQLiteContext();
  const store = useAccountStore();

  useEffect(() => {
    store.loadAccounts(db);
  }, [db]);

  return {
    accounts: store.accounts,
    isLoading: store.isLoading,
    error: store.error,
    netWorth: store.getNetWorth(),

    createAccount: (input: CreateAccountInput) => store.addAccount(db, input),
    updateAccount: (id: string, input: UpdateAccountInput) =>
      store.updateAccount(db, id, input),
    deleteAccount: (id: string) => store.deleteAccount(db, id),
    getAccountsByType: store.getAccountsByType,
    refresh: () => store.loadAccounts(db),
  };
}
