# Database

## Overview

The app uses SQLite via `expo-sqlite` for all persistent storage. The database file (`finance.db`) is created automatically on the device. There is no remote database or sync — all data stays local.

## Schema

The database is at **schema version 1** with the following tables:

### accounts

| Column | Type | Constraints |
|--------|------|------------|
| id | TEXT | PRIMARY KEY |
| name | TEXT | NOT NULL |
| type | TEXT | NOT NULL, CHECK: checking, savings, credit_card, investment, crypto, cash |
| balance | REAL | NOT NULL, DEFAULT 0 |
| currency | TEXT | NOT NULL, DEFAULT 'USD' |
| color | TEXT | |
| icon | TEXT | |
| is_archived | INTEGER | NOT NULL, DEFAULT 0 |
| created_at | TEXT | NOT NULL, DEFAULT datetime('now') |
| updated_at | TEXT | NOT NULL, DEFAULT datetime('now') |

### categories

| Column | Type | Constraints |
|--------|------|------------|
| id | TEXT | PRIMARY KEY |
| name | TEXT | NOT NULL |
| icon | TEXT | |
| color | TEXT | |
| type | TEXT | NOT NULL, CHECK: income, expense |
| parent_id | TEXT | FK -> categories(id) |
| is_custom | INTEGER | NOT NULL, DEFAULT 0 |
| sort_order | INTEGER | NOT NULL, DEFAULT 0 |

### transactions

| Column | Type | Constraints |
|--------|------|------------|
| id | TEXT | PRIMARY KEY |
| account_id | TEXT | NOT NULL, FK -> accounts(id) |
| category_id | TEXT | FK -> categories(id) |
| amount | REAL | NOT NULL |
| type | TEXT | NOT NULL, CHECK: income, expense, transfer |
| description | TEXT | |
| notes | TEXT | |
| date | TEXT | NOT NULL (YYYY-MM-DD) |
| is_recurring | INTEGER | NOT NULL, DEFAULT 0 |
| recurring_id | TEXT | FK -> recurring_transactions(id) |
| created_at | TEXT | NOT NULL, DEFAULT datetime('now') |
| updated_at | TEXT | NOT NULL, DEFAULT datetime('now') |

### transaction_tags

| Column | Type | Constraints |
|--------|------|------------|
| transaction_id | TEXT | NOT NULL, FK -> transactions(id) ON DELETE CASCADE |
| tag | TEXT | NOT NULL |
| | | PRIMARY KEY (transaction_id, tag) |

### transaction_splits

| Column | Type | Constraints |
|--------|------|------------|
| id | TEXT | PRIMARY KEY |
| transaction_id | TEXT | NOT NULL, FK -> transactions(id) ON DELETE CASCADE |
| category_id | TEXT | FK -> categories(id) |
| amount | REAL | NOT NULL |
| description | TEXT | |

### budgets

| Column | Type | Constraints |
|--------|------|------------|
| id | TEXT | PRIMARY KEY |
| category_id | TEXT | NOT NULL, FK -> categories(id) |
| amount | REAL | NOT NULL |
| period | TEXT | NOT NULL, CHECK: monthly, weekly, yearly |
| rollover | INTEGER | NOT NULL, DEFAULT 0 |
| start_date | TEXT | NOT NULL (YYYY-MM-DD) |
| created_at | TEXT | NOT NULL, DEFAULT datetime('now') |

### recurring_transactions

| Column | Type | Constraints |
|--------|------|------------|
| id | TEXT | PRIMARY KEY |
| account_id | TEXT | NOT NULL, FK -> accounts(id) |
| category_id | TEXT | FK -> categories(id) |
| amount | REAL | NOT NULL |
| type | TEXT | NOT NULL, CHECK: income, expense |
| description | TEXT | NOT NULL |
| frequency | TEXT | NOT NULL, CHECK: daily, weekly, biweekly, monthly, yearly |
| next_date | TEXT | NOT NULL (YYYY-MM-DD) |
| end_date | TEXT | |
| is_active | INTEGER | NOT NULL, DEFAULT 1 |
| created_at | TEXT | NOT NULL, DEFAULT datetime('now') |

### goals

| Column | Type | Constraints |
|--------|------|------------|
| id | TEXT | PRIMARY KEY |
| name | TEXT | NOT NULL |
| target_amount | REAL | NOT NULL |
| current_amount | REAL | NOT NULL, DEFAULT 0 |
| target_date | TEXT | |
| account_id | TEXT | FK -> accounts(id) |
| icon | TEXT | |
| color | TEXT | |
| created_at | TEXT | NOT NULL, DEFAULT datetime('now') |

### settings

| Column | Type | Constraints |
|--------|------|------------|
| key | TEXT | PRIMARY KEY |
| value | TEXT | NOT NULL |

## Indexes

```sql
idx_transactions_account   ON transactions(account_id)
idx_transactions_category  ON transactions(category_id)
idx_transactions_date      ON transactions(date)
idx_transactions_type      ON transactions(type)
idx_budgets_category       ON budgets(category_id)
idx_recurring_next_date    ON recurring_transactions(next_date)
```

## Migrations

Migrations are managed via SQLite's `PRAGMA user_version` in `src/db/migrations.ts`:

1. On app startup, `migrateDb()` reads the current `user_version`
2. If the version is behind `SCHEMA_VERSION`, it runs the necessary migration scripts in order
3. After all migrations complete, it sets `user_version` to the current schema version

Adding a new migration:
```typescript
// In migrations.ts
if (currentVersion < 2) {
  await db.execAsync(`ALTER TABLE ...`);
}
```

Then increment `SCHEMA_VERSION` in `schema.ts`.

## Seeding

On first run (schema version 0 -> 1), the app seeds:

**25 default categories** (defined in `src/db/seed.ts`):
- 18 expense categories: Food & Dining, Groceries, Transport, Housing, Utilities, Entertainment, Shopping, Health, Education, Personal Care, Travel, Insurance, Subscriptions, Gifts & Donations, Pets, Taxes, Fees & Charges, Other Expense
- 7 income categories: Salary, Freelance, Investments, Rental Income, Gifts Received, Refunds, Other Income

**Default settings**:
| Key | Default Value |
|-----|--------------|
| currency | USD |
| theme | system |
| date_format | MM/dd/yyyy |
| start_of_week | 0 (Sunday) |
| notifications_enabled | true |
| onboarding_complete | false |

## ID Generation

All primary keys are UUIDs generated via `expo-crypto`'s `randomUUID()`.

## Date Format

All date columns use ISO 8601 format (`YYYY-MM-DD`) stored as TEXT. Timestamps (`created_at`, `updated_at`) use SQLite's `datetime('now')` which produces `YYYY-MM-DD HH:MM:SS`.

## Repository Layer

Each repository module (`src/db/repositories/`) exports async functions that accept a `SQLiteDatabase` instance as the first parameter:

```typescript
// Example: accountRepo.ts
export async function getAllAccounts(db: SQLiteDatabase): Promise<Account[]> {
  return db.getAllAsync<Account>('SELECT * FROM accounts WHERE is_archived = 0 ORDER BY name');
}
```

This pattern keeps repositories as pure functions with no global state, making them easy to test and compose.

### Analytics Repository

The analytics repository (`analyticsRepo.ts`) contains specialized aggregation queries:

| Function | Purpose |
|----------|---------|
| `getSummary()` | Total income, expenses, savings rate for a date range |
| `getSpendingByCategory()` | Expense breakdown by category with percentages |
| `getIncomeExpenseTrend()` | Monthly income vs. expense over time |
| `getCashFlow()` | Monthly net and cumulative cash flow |
| `getTopMerchants()` | Top spending descriptions ranked by total |
| `getAverageSpending()` | Daily, weekly, monthly average expense |
| `getMonthlyComparison()` | Category spending: current vs. previous period |
