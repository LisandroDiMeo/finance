# Architecture

## Overview

Finance is a local-first mobile application. All data lives on the device in a SQLite database — there is no backend server, authentication, or cloud sync. The app follows a layered architecture with clear separation between presentation, state, and data.

## Layers

```
┌─────────────────────────────┐
│        Screens (app/)       │  Expo Router file-based pages
├─────────────────────────────┤
│     Components (src/        │  Feature-specific and shared UI
│       components/)          │
├─────────────────────────────┤
│   Hooks (src/hooks/)        │  Bridge between stores and DB context
├─────────────────────────────┤
│   Stores (src/stores/)      │  Zustand global state
├─────────────────────────────┤
│  Repositories (src/db/      │  SQL queries, data access
│    repositories/)           │
├─────────────────────────────┤
│     SQLite (expo-sqlite)    │  On-device database
└─────────────────────────────┘
```

### Screens (`app/`)

File-based routing powered by Expo Router. Each file in `app/` maps to a route:

- `app/(tabs)/` — Bottom tab navigation with four tabs: Home, Transactions, Budgets, Analytics
- `app/accounts/`, `app/transactions/`, etc. — Stack screens for CRUD operations
- Dynamic routes use `[id].tsx` convention (e.g., `app/accounts/[id].tsx`)

### Components (`src/components/`)

Organized by feature domain:

- `ui/` — Reusable primitives: `Button`, `Card`, `Input`, `AmountInput`, `Select`, `Modal`, `ProgressBar`, `Badge`, `EmptyState`
- `accounts/`, `transactions/`, `budgets/`, `goals/`, `recurring/` — Feature-specific components (forms, cards, list items)
- `analytics/` — Chart and insight visualization components

### Hooks (`src/hooks/`)

Custom hooks that wrap Zustand stores with the SQLite database context from Expo's `useSQLiteContext()`. They handle:

- Initializing store data on mount
- Passing the database instance to store actions
- Cross-feature synchronization (e.g., a goal contribution triggers account and transaction store refreshes)

### Stores (`src/stores/`)

Zustand stores manage global state for each feature. Each store contains:

- **State**: entity arrays, loading flags, errors, filters, pagination cursors
- **Actions**: CRUD operations that call repository functions and update state

Stores receive the `SQLiteDatabase` instance as a parameter to their actions (injected by hooks).

### Repositories (`src/db/repositories/`)

Pure data access functions that accept a `SQLiteDatabase` instance and return typed results. One repository per entity:

| Repository | Responsibility |
|-----------|---------------|
| `accountRepo.ts` | Account CRUD, balance updates, net worth |
| `transactionRepo.ts` | Transaction CRUD, search, filtering, pagination, splits, tags |
| `budgetRepo.ts` | Budget CRUD, spending calculations, rollover logic |
| `recurringRepo.ts` | Recurring CRUD, due date processing, backfill |
| `goalRepo.ts` | Goal CRUD, contributions, withdrawals |
| `analyticsRepo.ts` | Aggregation queries (trends, breakdowns, comparisons) |
| `categoryRepo.ts` | Category CRUD |

## Design Patterns

### Repository Pattern
All SQL queries are encapsulated in repository modules. Stores and hooks never write raw SQL — they call typed repository functions. This isolates the data layer and makes it testable.

### Store + Hook Pattern
Zustand stores hold global state but are not React-aware. Custom hooks bridge the gap by:
1. Accessing the SQLite context via `useSQLiteContext()`
2. Calling store actions with the database instance
3. Triggering data loads on mount via `useEffect`

### Form Validation with Zod
Every form uses `react-hook-form` with a Zod schema resolver (`src/utils/validation.ts`). Schemas define field types, constraints, and default values. The same schemas serve as the source of truth for TypeScript form types via `z.infer<>`.

### Atomic Operations
Operations that modify multiple tables (e.g., transfers updating two account balances, recurring transaction processing) use SQLite transactions to ensure consistency.

## Styling

The app uses NativeWind (Tailwind CSS for React Native). Utility classes are applied directly in JSX. A custom theme defines:

- Color palette with semantic tokens (primary, success, warning, danger)
- Spacing and typography scales
- Dark mode support via `userInterfaceStyle: "automatic"`

## Navigation

Expo Router provides file-based routing with typed route parameters:

- **Tab Navigator**: `app/(tabs)/_layout.tsx` — 4 tabs with Ionicons
- **Stack Screens**: Each feature directory has its own screens for list, detail, create, and edit views
- **Root Layout**: `app/_layout.tsx` — Wraps the app with SQLite provider, theme provider, and runs database migrations on startup

## Platform Support

| Platform | Status |
|----------|--------|
| Android | Primary target (`com.eldiem.finance`) |
| iOS | Supported |
| Web | Experimental (via Expo web) |

The app uses React Native's New Architecture (`newArchEnabled: true`) and the React Compiler (experimental).
