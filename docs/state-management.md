# State Management

## Overview

The app uses [Zustand](https://github.com/pmndrs/zustand) for global state management. Each major feature has its own store, and custom React hooks wire the stores to the SQLite database context.

## Architecture

```
Screen / Component
        │
        ▼
  Custom Hook (src/hooks/)
   ├── useSQLiteContext()   ← gets DB instance from Expo provider
   ├── useEffect()          ← loads data on mount
   └── store.action(db)     ← passes DB to store actions
        │
        ▼
  Zustand Store (src/stores/)
   ├── state (entities, loading, error)
   └── actions (CRUD that call repositories)
        │
        ▼
  Repository (src/db/repositories/)
   └── SQL queries via expo-sqlite
```

## Stores

### useAccountStore

| State | Type | Description |
|-------|------|-------------|
| `accounts` | `Account[]` | All active (non-archived) accounts |
| `isLoading` | `boolean` | Loading indicator |

| Action | Description |
|--------|-------------|
| `loadAccounts(db)` | Fetch all active accounts |
| `addAccount(db, data)` | Create a new account |
| `updateAccount(db, id, data)` | Update an existing account |
| `deleteAccount(db, id)` | Archive an account |
| `getNetWorth()` | Sum all account balances |
| `getAccountsByType(type)` | Filter accounts by type |

### useTransactionStore

| State | Type | Description |
|-------|------|-------------|
| `transactions` | `Transaction[]` | Current page of transactions |
| `filters` | `TransactionFilters` | Active search/filter criteria |
| `isLoading` | `boolean` | Loading indicator |
| `hasMore` | `boolean` | Whether more pages exist |

| Action | Description |
|--------|-------------|
| `loadTransactions(db)` | Fetch first page with current filters |
| `loadMore(db)` | Fetch next page (offset pagination, 50/page) |
| `addTransaction(db, data)` | Create transaction, update account balance |
| `updateTransaction(db, id, data)` | Update transaction and recompute balance |
| `deleteTransaction(db, id)` | Delete and reverse balance effect |
| `setFilters(filters)` | Update filter criteria |

### useBudgetStore

| State | Type | Description |
|-------|------|-------------|
| `budgets` | `BudgetWithSpending[]` | Budgets with computed spending for current period |
| `currentPeriod` | `{ month, year }` | Currently viewed period |
| `isLoading` | `boolean` | Loading indicator |

| Action | Description |
|--------|-------------|
| `loadBudgets(db)` | Fetch budgets with spending for current period |
| `addBudget(db, data)` | Create a budget |
| `updateBudget(db, id, data)` | Update a budget |
| `deleteBudget(db, id)` | Delete a budget |
| `navigatePeriod(direction)` | Move to previous/next period |

### useRecurringStore

| State | Type | Description |
|-------|------|-------------|
| `recurring` | `RecurringTransaction[]` | All recurring rules |
| `upcoming` | `UpcomingBill[]` | Bills due in next 30 days |
| `monthlyTotal` | `number` | Estimated monthly cost |
| `isLoading` | `boolean` | Loading indicator |
| `lastProcessed` | `string \| null` | Timestamp of last processing run |

| Action | Description |
|--------|-------------|
| `loadRecurring(db)` | Fetch all recurring rules |
| `addRecurring(db, data)` | Create a recurring rule |
| `updateRecurring(db, id, data)` | Update a rule |
| `deleteRecurring(db, id)` | Delete a rule |
| `processRecurring(db)` | Materialize all due transactions, advance next dates |

### useGoalStore

| State | Type | Description |
|-------|------|-------------|
| `goals` | `Goal[]` | All savings goals |
| `isLoading` | `boolean` | Loading indicator |

| Action | Description |
|--------|-------------|
| `loadGoals(db)` | Fetch all goals |
| `addGoal(db, data)` | Create a goal |
| `updateGoal(db, id, data)` | Update a goal |
| `deleteGoal(db, id)` | Delete a goal |
| `contributeFunds(db, id, amount)` | Add funds to a goal |
| `withdrawFunds(db, id, amount)` | Withdraw funds from a goal |

## Custom Hooks

Hooks in `src/hooks/` wrap each store and provide a React-friendly interface:

```typescript
// Example: useAccounts.ts
export function useAccounts() {
  const db = useSQLiteContext();
  const store = useAccountStore();

  useEffect(() => {
    store.loadAccounts(db);
  }, []);

  return {
    accounts: store.accounts,
    isLoading: store.isLoading,
    addAccount: (data) => store.addAccount(db, data),
    // ...
  };
}
```

### Cross-Feature Synchronization

Some operations affect multiple stores. For example, contributing to a savings goal also creates a transaction and updates an account balance. The hooks handle this by calling multiple store refresh actions after such operations:

```
contributeFunds() → goalStore.contributeFunds(db)
                   → transactionStore.loadTransactions(db)  // refresh
                   → accountStore.loadAccounts(db)           // refresh
```

## Form State

Form state is managed locally with `react-hook-form`, not in Zustand stores. Each form screen uses:

```typescript
const { control, handleSubmit } = useForm<AccountFormData>({
  resolver: zodResolver(accountSchema),
  defaultValues: { ... },
});
```

Zod schemas (`src/utils/validation.ts`) serve as the single source of truth for validation rules and TypeScript types.
