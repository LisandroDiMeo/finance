# Finance

A local-first personal finance management app built with React Native and Expo. Track accounts, transactions, budgets, recurring payments, savings goals, and get analytics insights — all stored privately on your device.

## Features

### Accounts
- Create and manage multiple account types: checking, savings, credit card, investment, crypto, and cash
- Track balances per account with customizable currency
- Personalize with colors and icons
- Archive accounts without losing history
- Net worth calculation across all active accounts

### Transactions
- Record income, expenses, and inter-account transfers
- Atomic multi-account transfers with automatic balance updates
- Tag transactions for flexible categorization
- Split a single transaction across multiple categories
- Full-text search by description and notes
- Filter by account, category, type, date range, or tags
- Paginated list with "load more" (50 per page)
- Auto-suggested categories based on description keywords

### Budgets
- Set weekly, monthly, or yearly spending limits per category
- Real-time progress tracking against budget limits
- Optional rollover of unspent amounts to the next period
- Color-coded progress bars: normal, warning (80-100%), over budget (>100%)
- Period navigation to review past and upcoming budgets

### Recurring Transactions
- Automate income and expense entries on a schedule
- Frequencies: daily, weekly, biweekly, monthly, yearly
- Optional end date for time-limited recurrences
- Automatic processing: materializes due transactions and backfills missed ones (up to 366 iterations)
- Monthly cost/income estimation
- Upcoming bills preview for the next 30 days
- Deactivate without deleting

### Savings Goals
- Define goals with a target amount and optional target date
- Circular progress ring visualization
- Link a goal to a specific account
- Contribute or withdraw funds toward any goal
- View active and completed goals separately
- Total saved across all goals

### Analytics
- Adjustable period: week, month, quarter, or year with navigation
- Summary cards: total income, total expenses, savings rate, transaction count
- Category breakdown (pie chart)
- Income vs. expense trend (line chart over 6 periods)
- Cumulative cash flow
- Period-over-period category comparison
- Top spending descriptions
- Average daily, weekly, and monthly spending
- Insight cards for spending alerts and trends

### Categories
- 25 pre-loaded categories (18 expense, 7 income) with icons and colors
- Create custom categories
- Parent-child hierarchy support

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native 0.81 + Expo 54 |
| Routing | Expo Router 6 (file-based, typed routes) |
| Styling | NativeWind 4 (Tailwind CSS for React Native) |
| State | Zustand 5 |
| Forms | React Hook Form 7 + Zod 4 |
| Database | SQLite via expo-sqlite (local, on-device) |
| Dates | date-fns 4 |
| Language | TypeScript 5.9 |
| Testing | Jest 29 + React Native Testing Library |

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- Android Studio (for Android) or Xcode (for iOS)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd finance

# Install dependencies
npm install
```

### Running the App

```bash
# Start the Expo dev server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on web
npm run web
```

### Running Tests

```bash
npm test
```

### Linting

```bash
npm run lint
```

## Project Structure

```
finance/
├── app/                        # Expo Router screens (file-based routing)
│   ├── (tabs)/                 # Tab navigation (Home, Transactions, Budgets, Analytics)
│   ├── accounts/               # Account CRUD screens
│   ├── transactions/           # Transaction CRUD screens
│   ├── budgets/                # Budget screens
│   ├── recurring/              # Recurring transaction screens
│   └── goals/                  # Savings goal screens
├── src/
│   ├── components/             # React components organized by feature
│   │   ├── accounts/
│   │   ├── analytics/
│   │   ├── budgets/
│   │   ├── goals/
│   │   ├── recurring/
│   │   ├── transactions/
│   │   └── ui/                 # Shared UI primitives (Button, Card, Input, etc.)
│   ├── db/
│   │   ├── schema.ts           # SQLite table definitions
│   │   ├── migrations.ts       # Versioned migration runner
│   │   ├── seed.ts             # Default categories and settings
│   │   └── repositories/       # Data access layer (one per entity)
│   ├── stores/                 # Zustand state stores
│   ├── hooks/                  # Custom React hooks (wrap stores + DB context)
│   ├── utils/                  # Utilities (currency, dates, validation, etc.)
│   ├── types/                  # TypeScript type definitions
│   └── theme/                  # Colors, spacing, typography tokens
├── __tests__/                  # Jest test files
├── app.json                    # Expo configuration
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── docs/                       # Technical documentation
```

## Documentation

Detailed technical documentation is available in the [`docs/`](./docs) directory:

- [Architecture](./docs/architecture.md) — System design, data flow, and design patterns
- [Database](./docs/database.md) — Schema, migrations, seeding, and repository layer
- [State Management](./docs/state-management.md) — Zustand stores, hooks, and data flow
- [Features](./docs/features.md) — Detailed breakdown of every feature module

## License

Private project.
