import { create } from "zustand";
import type { SQLiteDatabase } from "expo-sqlite";
import type { Account, AccountType, CreateAccountInput, UpdateAccountInput } from "@/src/types";
import * as accountRepo from "@/src/db/repositories/accountRepo";

interface AccountState {
  accounts: Account[];
  isLoading: boolean;
  error: string | null;
}

interface AccountActions {
  loadAccounts: (db: SQLiteDatabase) => Promise<void>;
  addAccount: (db: SQLiteDatabase, input: CreateAccountInput) => Promise<Account>;
  updateAccount: (db: SQLiteDatabase, id: string, input: UpdateAccountInput) => Promise<Account>;
  deleteAccount: (db: SQLiteDatabase, id: string) => Promise<void>;
  getNetWorth: () => number;
  getAccountsByType: (type: AccountType) => Account[];
}

export const useAccountStore = create<AccountState & AccountActions>(
  (set, get) => ({
    accounts: [],
    isLoading: false,
    error: null,

    loadAccounts: async (db) => {
      set({ isLoading: true, error: null });
      try {
        const accounts = await accountRepo.getAllAccounts(db);
        set({ accounts, isLoading: false });
      } catch (e) {
        set({ error: (e as Error).message, isLoading: false });
      }
    },

    addAccount: async (db, input) => {
      const account = await accountRepo.createAccount(db, input);
      set((state) => ({ accounts: [...state.accounts, account] }));
      return account;
    },

    updateAccount: async (db, id, input) => {
      const updated = await accountRepo.updateAccount(db, id, input);
      set((state) => ({
        accounts: state.accounts.map((a) => (a.id === id ? updated : a)),
      }));
      return updated;
    },

    deleteAccount: async (db, id) => {
      await accountRepo.deleteAccount(db, id);
      set((state) => ({
        accounts: state.accounts.filter((a) => a.id !== id),
      }));
    },

    getNetWorth: () => {
      const { accounts } = get();
      const assetTypes: AccountType[] = [
        "checking",
        "savings",
        "investment",
        "crypto",
        "cash",
      ];
      return accounts.reduce((total, account) => {
        if (assetTypes.includes(account.type)) {
          return total + account.balance;
        }
        return total - Math.abs(account.balance);
      }, 0);
    },

    getAccountsByType: (type) => {
      return get().accounts.filter((a) => a.type === type);
    },
  })
);
