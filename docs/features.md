# Features

Detailed breakdown of each feature module in the app.

## Accounts

**Screens**: `app/accounts/index.tsx`, `app/accounts/new.tsx`, `app/accounts/[id].tsx`
**Components**: `src/components/accounts/`
**Repository**: `src/db/repositories/accountRepo.ts`
**Store**: `src/stores/accountStore.ts`

### Account Types

| Type | Description |
|------|-------------|
| `checking` | Standard bank checking account |
| `savings` | Savings account |
| `credit_card` | Credit card |
| `investment` | Investment/brokerage account |
| `crypto` | Cryptocurrency wallet |
| `cash` | Physical cash |

### Capabilities

- **Create**: Name, type, starting balance, currency, color, icon
- **Edit**: All fields except ID
- **Archive**: Soft-delete via `is_archived` flag (preserves transaction history)
- **Net Worth**: Summed from all active account balances
- **Grouping**: Accounts are grouped by type in the list view

### Balance Updates

Account balances are updated automatically when transactions are created, edited, or deleted:
- **Income**: Increases the account balance
- **Expense**: Decreases the account balance
- **Transfer**: Decreases source account, increases destination account (atomic operation)

---

## Transactions

**Screens**: `app/transactions/`, `app/(tabs)/transactions.tsx`
**Components**: `src/components/transactions/`
**Repository**: `src/db/repositories/transactionRepo.ts`
**Store**: `src/stores/transactionStore.ts`

### Transaction Types

| Type | Effect |
|------|--------|
| `income` | Increases account balance |
| `expense` | Decreases account balance |
| `transfer` | Moves funds between two accounts |

### Search & Filtering

- **Full-text search**: Matches against `description` and `notes` fields
- **Filters**: Account, category, type (income/expense/transfer), date range, tags
- **Pagination**: 50 transactions per page, "load more" button for next page

### Tags

Transactions can have multiple tags stored in the `transaction_tags` table. Tags are free-form text strings and are searchable.

### Splits

A single transaction can be split across multiple categories via the `transaction_splits` table. Each split has its own category and amount. The sum of split amounts should equal the transaction amount.

### Category Auto-Suggestion

When entering a description, the app suggests categories based on keyword matching from previous transactions. Implemented in `src/utils/categories.ts`.

---

## Budgets

**Screens**: `app/budgets/`, `app/(tabs)/budgets.tsx`
**Components**: `src/components/budgets/`
**Repository**: `src/db/repositories/budgetRepo.ts`
**Store**: `src/stores/budgetStore.ts`

### Budget Configuration

| Field | Options |
|-------|---------|
| Category | Any expense category |
| Amount | Target spending limit |
| Period | Weekly, monthly, or yearly |
| Rollover | Yes/No — carry unspent amount to next period |
| Start Date | When tracking begins |

### Spending Calculation

For each budget, the app queries total spending in the linked category for the current period window. The period window is computed from the budget's `period` and `start_date`.

### Rollover Logic

When rollover is enabled, the app calculates unspent amounts from the previous period and adds them to the current period's available budget. This means:

```
Available = budget_amount + rollover_from_previous - spent_this_period
```

### Progress Visualization

- **Green**: Under 80% spent
- **Orange/Amber**: 80-100% spent
- **Red**: Over 100% (overspent)

### Period Navigation

Users can browse forward and backward through periods to see past budget performance.

---

## Recurring Transactions

**Screens**: `app/recurring/`
**Components**: `src/components/recurring/`
**Repository**: `src/db/repositories/recurringRepo.ts`
**Store**: `src/stores/recurringStore.ts`

### Frequencies

| Frequency | Schedule |
|-----------|----------|
| `daily` | Every day |
| `weekly` | Every 7 days |
| `biweekly` | Every 14 days |
| `monthly` | Same day each month |
| `yearly` | Same day each year |

### Processing Logic

1. On app open, `processRecurring()` is called
2. For each active recurring rule where `next_date <= today`:
   - Create a transaction for each missed occurrence (backfill, capped at 366 iterations)
   - Update the account balance for each materialized transaction
   - Advance `next_date` to the next occurrence
   - If `end_date` is set and `next_date > end_date`, deactivate the rule
3. All operations run inside a SQLite transaction for atomicity

### Monthly Estimation

The store estimates the total monthly cost/income by normalizing each recurring rule's amount to a monthly equivalent based on its frequency:

| Frequency | Monthly Multiplier |
|-----------|-------------------|
| daily | ~30 |
| weekly | ~4.33 |
| biweekly | ~2.17 |
| monthly | 1 |
| yearly | ~0.083 |

### Upcoming Bills

The upcoming bills preview shows all active recurring transactions whose `next_date` falls within the next 30 days, sorted by date.

---

## Savings Goals

**Screens**: `app/goals/`
**Components**: `src/components/goals/`
**Repository**: `src/db/repositories/goalRepo.ts`
**Store**: `src/stores/goalStore.ts`

### Goal Configuration

| Field | Description |
|-------|-------------|
| Name | Goal name (e.g., "Emergency Fund") |
| Target Amount | Amount to save |
| Target Date | Optional deadline |
| Account | Optional linked account |
| Icon | Visual identifier |
| Color | Custom color |

### Contributions & Withdrawals

- **Contribute**: Increases `current_amount` on the goal. If linked to an account, creates a corresponding transaction
- **Withdraw**: Decreases `current_amount`. Creates a reverse transaction if account-linked

### Progress Visualization

Goals display a circular progress ring showing `current_amount / target_amount` as a percentage. The ring fills clockwise with the goal's assigned color.

### Goal States

- **Active**: `current_amount < target_amount`
- **Completed**: `current_amount >= target_amount`

---

## Analytics

**Screen**: `app/(tabs)/analytics.tsx`
**Components**: `src/components/analytics/`
**Repository**: `src/db/repositories/analyticsRepo.ts`
**Hook**: `src/hooks/useAnalytics.ts`

### Period Selection

Users can view analytics for:
- **Week**: 7-day window
- **Month**: Calendar month
- **Quarter**: 3-month window
- **Year**: Calendar year

Navigation arrows allow browsing past periods.

### Available Analyses

| Analysis | Description | Visualization |
|----------|-------------|---------------|
| Summary | Total income, expenses, savings rate, transaction count | Stat cards |
| Category Breakdown | Expense distribution by category | Pie chart |
| Income vs. Expense Trend | Income and expense totals over 6 periods | Line chart |
| Cash Flow | Monthly net income and cumulative total | Bar/line chart |
| Category Comparison | Current vs. previous period per category | Comparison bars |
| Top Spending | Highest-spending descriptions/merchants | Ranked list |
| Average Spending | Daily, weekly, monthly averages | Stat display |
| Insights | Auto-generated alerts (high spending, trends) | Insight cards |

### Insight Generation

The analytics hook generates insight cards based on computed data:
- **High spending alert**: When a category exceeds a threshold
- **Positive trend**: When spending decreased vs. previous period
- **Negative trend**: When spending increased vs. previous period

---

## Categories

**Repository**: `src/db/repositories/categoryRepo.ts`
**Validation**: `src/utils/validation.ts` (`categorySchema`)

### Default Categories

**Expense (18)**: Food & Dining, Groceries, Transport, Housing, Utilities, Entertainment, Shopping, Health, Education, Personal Care, Travel, Insurance, Subscriptions, Gifts & Donations, Pets, Taxes, Fees & Charges, Other Expense

**Income (7)**: Salary, Freelance, Investments, Rental Income, Gifts Received, Refunds, Other Income

### Custom Categories

Users can create custom categories with:
- Name (required, max 50 chars)
- Icon (Ionicons name)
- Color (hex code)
- Type (income or expense)
- Parent category (optional, for hierarchy)

Custom categories have `is_custom = 1` to distinguish them from seeded defaults.
