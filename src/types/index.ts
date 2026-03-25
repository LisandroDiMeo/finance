// Account types
export type AccountType =
  | "checking"
  | "savings"
  | "credit_card"
  | "investment"
  | "crypto"
  | "cash";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  color: string | null;
  icon: string | null;
  is_archived: number;
  created_at: string;
  updated_at: string;
}

export interface CreateAccountInput {
  name: string;
  type: AccountType;
  balance?: number;
  currency?: string;
  color?: string;
  icon?: string;
}

export interface UpdateAccountInput {
  name?: string;
  type?: AccountType;
  balance?: number;
  currency?: string;
  color?: string;
  icon?: string;
}

// Category types
export type CategoryType = "income" | "expense";

export interface Category {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  type: CategoryType;
  parent_id: string | null;
  is_custom: number;
  sort_order: number;
}

export interface CreateCategoryInput {
  name: string;
  icon?: string;
  color?: string;
  type: CategoryType;
  parent_id?: string;
}

// Transaction types
export type TransactionType = "income" | "expense" | "transfer";

export interface Transaction {
  id: string;
  account_id: string;
  category_id: string | null;
  amount: number;
  type: TransactionType;
  description: string | null;
  notes: string | null;
  date: string;
  is_recurring: number;
  recurring_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface TransactionWithDetails extends Transaction {
  account_name?: string;
  category_name?: string;
  category_icon?: string;
  tags?: string[];
  splits?: TransactionSplit[];
}

export interface CreateTransactionInput {
  account_id: string;
  category_id?: string;
  amount: number;
  type: TransactionType;
  description?: string;
  notes?: string;
  date: string;
  tags?: string[];
  splits?: CreateTransactionSplitInput[];
  // For transfers
  to_account_id?: string;
}

export interface UpdateTransactionInput {
  account_id?: string;
  category_id?: string;
  amount?: number;
  type?: TransactionType;
  description?: string;
  notes?: string;
  date?: string;
}

export interface TransactionFilters {
  account_id?: string;
  category_id?: string;
  type?: TransactionType;
  date_from?: string;
  date_to?: string;
  search?: string;
  tags?: string[];
}

// Transaction split types
export interface TransactionSplit {
  id: string;
  transaction_id: string;
  category_id: string | null;
  amount: number;
  description: string | null;
}

export interface CreateTransactionSplitInput {
  category_id?: string;
  amount: number;
  description?: string;
}

// Budget types
export type BudgetPeriod = "monthly" | "weekly" | "yearly";

export interface Budget {
  id: string;
  category_id: string;
  amount: number;
  period: BudgetPeriod;
  rollover: number;
  start_date: string;
  created_at: string;
}

export interface BudgetWithSpent extends Budget {
  spent: number;
  remaining: number;
  percentage: number;
  rollover_amount: number;
  category_name?: string;
  category_icon?: string;
}

export interface CreateBudgetInput {
  category_id: string;
  amount: number;
  period: BudgetPeriod;
  rollover?: boolean;
  start_date: string;
}

export interface UpdateBudgetInput {
  amount?: number;
  period?: BudgetPeriod;
  rollover?: boolean;
}

// Recurring transaction types
export type RecurringFrequency =
  | "daily"
  | "weekly"
  | "biweekly"
  | "monthly"
  | "yearly";

export interface RecurringTransaction {
  id: string;
  account_id: string;
  category_id: string | null;
  amount: number;
  type: TransactionType;
  description: string;
  frequency: RecurringFrequency;
  next_date: string;
  end_date: string | null;
  is_active: number;
  created_at: string;
}

export interface CreateRecurringInput {
  account_id: string;
  category_id?: string;
  amount: number;
  type: TransactionType;
  description: string;
  frequency: RecurringFrequency;
  next_date: string;
  end_date?: string;
}

export interface UpdateRecurringInput {
  account_id?: string;
  category_id?: string;
  amount?: number;
  type?: TransactionType;
  description?: string;
  frequency?: RecurringFrequency;
  next_date?: string;
  end_date?: string | null;
  is_active?: number;
}

// Goal types
export interface Goal {
  id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string | null;
  account_id: string | null;
  icon: string | null;
  color: string | null;
  created_at: string;
}

export interface CreateGoalInput {
  name: string;
  target_amount: number;
  current_amount?: number;
  target_date?: string;
  account_id?: string;
  icon?: string;
  color?: string;
}

export interface UpdateGoalInput {
  name?: string;
  target_amount?: number;
  current_amount?: number;
  target_date?: string | null;
  account_id?: string | null;
  icon?: string;
  color?: string;
}

// Settings types
export type ThemeMode = "light" | "dark" | "system";

export interface AppSettings {
  currency: string;
  theme: ThemeMode;
  date_format: string;
  start_of_week: number; // 0 = Sunday, 1 = Monday
  notifications_enabled: boolean;
  onboarding_complete: boolean;
}
