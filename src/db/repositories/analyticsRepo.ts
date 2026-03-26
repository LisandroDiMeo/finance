import type { SQLiteDatabase } from "expo-sqlite";

export interface CategorySpending {
  category_id: string;
  category_name: string;
  category_icon: string | null;
  category_color: string | null;
  total: number;
  count: number;
  percentage: number;
}

export interface IncomeExpenseTrend {
  month: string;
  income: number;
  expense: number;
}

export interface CashFlowData {
  month: string;
  income: number;
  expense: number;
  net: number;
  cumulative: number;
}

export interface TopMerchant {
  description: string;
  total: number;
  count: number;
}

export interface MonthlyComparison {
  category_name: string;
  category_icon: string | null;
  category_color: string | null;
  current_total: number;
  previous_total: number;
  change_percent: number;
}

export interface AnalyticsSummary {
  totalIncome: number;
  totalExpense: number;
  transactionCount: number;
  savingsRate: number;
}

export interface AnalyticsData {
  summary: AnalyticsSummary;
  categorySpending: CategorySpending[];
  trend: IncomeExpenseTrend[];
  cashFlow: CashFlowData[];
  topMerchants: TopMerchant[];
  comparison: MonthlyComparison[];
  averageSpending: { daily: number; weekly: number; monthly: number };
}

export async function getSummary(
  db: SQLiteDatabase,
  dateFrom: string,
  dateTo: string
): Promise<AnalyticsSummary> {
  const result = await db.getFirstAsync<{
    total_income: number;
    total_expense: number;
    transaction_count: number;
  }>(
    `SELECT
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense,
      COUNT(*) as transaction_count
    FROM transactions
    WHERE date >= ? AND date <= ? AND type != 'transfer'`,
    [dateFrom, dateTo]
  );

  const totalIncome = result?.total_income ?? 0;
  const totalExpense = result?.total_expense ?? 0;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  return {
    totalIncome,
    totalExpense,
    transactionCount: result?.transaction_count ?? 0,
    savingsRate,
  };
}

export async function getSpendingByCategory(
  db: SQLiteDatabase,
  dateFrom: string,
  dateTo: string
): Promise<CategorySpending[]> {
  const rows = await db.getAllAsync<{
    category_id: string;
    category_name: string;
    category_icon: string | null;
    category_color: string | null;
    total: number;
    count: number;
  }>(
    `SELECT
      c.id as category_id,
      c.name as category_name,
      c.icon as category_icon,
      c.color as category_color,
      SUM(t.amount) as total,
      COUNT(*) as count
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.type = 'expense' AND t.date >= ? AND t.date <= ?
    GROUP BY c.id
    ORDER BY total DESC`,
    [dateFrom, dateTo]
  );

  const grandTotal = rows.reduce((sum, r) => sum + r.total, 0);

  return rows.map((r) => ({
    ...r,
    percentage: grandTotal > 0 ? (r.total / grandTotal) * 100 : 0,
  }));
}

export async function getIncomeExpenseTrend(
  db: SQLiteDatabase,
  dateFrom: string,
  dateTo: string
): Promise<IncomeExpenseTrend[]> {
  return db.getAllAsync<IncomeExpenseTrend>(
    `SELECT
      strftime('%Y-%m', date) as month,
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
    FROM transactions
    WHERE date >= ? AND date <= ? AND type != 'transfer'
    GROUP BY month
    ORDER BY month`,
    [dateFrom, dateTo]
  );
}

export async function getCashFlow(
  db: SQLiteDatabase,
  dateFrom: string,
  dateTo: string
): Promise<CashFlowData[]> {
  const rows = await db.getAllAsync<{
    month: string;
    income: number;
    expense: number;
  }>(
    `SELECT
      strftime('%Y-%m', date) as month,
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
    FROM transactions
    WHERE date >= ? AND date <= ? AND type != 'transfer'
    GROUP BY month
    ORDER BY month`,
    [dateFrom, dateTo]
  );

  let cumulative = 0;
  return rows.map((r) => {
    const net = r.income - r.expense;
    cumulative += net;
    return { ...r, net, cumulative };
  });
}

export async function getTopMerchants(
  db: SQLiteDatabase,
  dateFrom: string,
  dateTo: string,
  limit: number = 10
): Promise<TopMerchant[]> {
  return db.getAllAsync<TopMerchant>(
    `SELECT
      description,
      SUM(amount) as total,
      COUNT(*) as count
    FROM transactions
    WHERE type = 'expense' AND date >= ? AND date <= ?
      AND description IS NOT NULL AND description != ''
    GROUP BY LOWER(description)
    ORDER BY total DESC
    LIMIT ?`,
    [dateFrom, dateTo, limit]
  );
}

export async function getAverageSpending(
  db: SQLiteDatabase,
  dateFrom: string,
  dateTo: string
): Promise<{ daily: number; weekly: number; monthly: number }> {
  const result = await db.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0) as total
    FROM transactions
    WHERE type = 'expense' AND date >= ? AND date <= ?`,
    [dateFrom, dateTo]
  );

  const total = result?.total ?? 0;
  const from = new Date(dateFrom);
  const to = new Date(dateTo);
  const days = Math.max(1, Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)) + 1);

  const daily = total / days;
  return {
    daily,
    weekly: daily * 7,
    monthly: daily * 30,
  };
}

export async function getMonthlyComparison(
  db: SQLiteDatabase,
  currentFrom: string,
  currentTo: string,
  previousFrom: string,
  previousTo: string
): Promise<MonthlyComparison[]> {
  const rows = await db.getAllAsync<{
    category_name: string;
    category_icon: string | null;
    category_color: string | null;
    current_total: number;
    previous_total: number;
  }>(
    `SELECT
      c.name as category_name,
      c.icon as category_icon,
      c.color as category_color,
      COALESCE(SUM(CASE WHEN t.date >= ? AND t.date <= ? THEN t.amount ELSE 0 END), 0) as current_total,
      COALESCE(SUM(CASE WHEN t.date >= ? AND t.date <= ? THEN t.amount ELSE 0 END), 0) as previous_total
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.type = 'expense'
      AND ((t.date >= ? AND t.date <= ?) OR (t.date >= ? AND t.date <= ?))
    GROUP BY c.id
    HAVING current_total > 0 OR previous_total > 0
    ORDER BY current_total DESC`,
    [
      currentFrom, currentTo,
      previousFrom, previousTo,
      currentFrom, currentTo,
      previousFrom, previousTo,
    ]
  );

  return rows.map((r) => ({
    ...r,
    change_percent:
      r.previous_total > 0
        ? ((r.current_total - r.previous_total) / r.previous_total) * 100
        : r.current_total > 0
        ? 100
        : 0,
  }));
}
