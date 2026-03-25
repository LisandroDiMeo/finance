import type { SQLiteDatabase } from "expo-sqlite";
import { randomUUID } from "expo-crypto";
import type {
  Budget,
  BudgetWithSpent,
  CreateBudgetInput,
  UpdateBudgetInput,
  TransactionWithDetails,
} from "@/src/types";

export async function getAllBudgets(
  db: SQLiteDatabase
): Promise<(Budget & { category_name?: string; category_icon?: string })[]> {
  return db.getAllAsync(
    `SELECT b.*, c.name as category_name, c.icon as category_icon
     FROM budgets b
     LEFT JOIN categories c ON b.category_id = c.id
     ORDER BY c.name ASC`
  );
}

export async function getBudgetById(
  db: SQLiteDatabase,
  id: string
): Promise<(Budget & { category_name?: string; category_icon?: string }) | null> {
  return db.getFirstAsync(
    `SELECT b.*, c.name as category_name, c.icon as category_icon
     FROM budgets b
     LEFT JOIN categories c ON b.category_id = c.id
     WHERE b.id = ?`,
    [id]
  );
}

export async function getAllWithSpent(
  db: SQLiteDatabase,
  periodStart: string,
  periodEnd: string
): Promise<BudgetWithSpent[]> {
  const rows = await db.getAllAsync<
    Budget & { category_name: string; category_icon: string; spent: number }
  >(
    `SELECT b.*, c.name as category_name, c.icon as category_icon,
       COALESCE(SUM(t.amount), 0) as spent
     FROM budgets b
     LEFT JOIN categories c ON b.category_id = c.id
     LEFT JOIN transactions t ON t.category_id = b.category_id
       AND t.type = 'expense'
       AND t.date >= ? AND t.date <= ?
     GROUP BY b.id
     ORDER BY c.name ASC`,
    [periodStart, periodEnd]
  );

  const results: BudgetWithSpent[] = [];

  for (const row of rows) {
    let rollover_amount = 0;
    if (row.rollover) {
      rollover_amount = await calculateRollover(db, row, periodStart);
    }

    const effectiveBudget = row.amount + rollover_amount;
    const spent = row.spent;
    const remaining = effectiveBudget - spent;
    const percentage = effectiveBudget > 0 ? spent / effectiveBudget : 0;

    results.push({
      ...row,
      spent,
      remaining,
      percentage,
      rollover_amount,
    });
  }

  return results;
}

export async function calculateRollover(
  db: SQLiteDatabase,
  budget: Budget,
  currentPeriodStart: string
): Promise<number> {
  // Determine the previous period's date range based on budget period type
  const currentStart = new Date(currentPeriodStart);
  let prevStart: Date;
  let prevEnd: Date;

  if (budget.period === "monthly") {
    prevStart = new Date(currentStart);
    prevStart.setMonth(prevStart.getMonth() - 1);
    prevEnd = new Date(currentStart);
    prevEnd.setDate(prevEnd.getDate() - 1);
  } else if (budget.period === "weekly") {
    prevStart = new Date(currentStart);
    prevStart.setDate(prevStart.getDate() - 7);
    prevEnd = new Date(currentStart);
    prevEnd.setDate(prevEnd.getDate() - 1);
  } else {
    // yearly
    prevStart = new Date(currentStart);
    prevStart.setFullYear(prevStart.getFullYear() - 1);
    prevEnd = new Date(currentStart);
    prevEnd.setDate(prevEnd.getDate() - 1);
  }

  const prevStartStr = prevStart.toISOString().split("T")[0];
  const prevEndStr = prevEnd.toISOString().split("T")[0];

  const result = await db.getFirstAsync<{ spent: number }>(
    `SELECT COALESCE(SUM(t.amount), 0) as spent
     FROM transactions t
     WHERE t.category_id = ?
       AND t.type = 'expense'
       AND t.date >= ? AND t.date <= ?`,
    [budget.category_id, prevStartStr, prevEndStr]
  );

  const prevSpent = result?.spent ?? 0;
  const surplus = budget.amount - prevSpent;

  // Only carry over positive surplus (unspent budget)
  return Math.max(0, surplus);
}

export async function createBudget(
  db: SQLiteDatabase,
  input: CreateBudgetInput
): Promise<Budget> {
  const id = randomUUID();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO budgets (id, category_id, amount, period, rollover, start_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.category_id,
      input.amount,
      input.period,
      input.rollover ? 1 : 0,
      input.start_date,
      now,
    ]
  );

  const budget = await db.getFirstAsync<Budget>(
    "SELECT * FROM budgets WHERE id = ?",
    [id]
  );
  return budget!;
}

export async function updateBudget(
  db: SQLiteDatabase,
  id: string,
  input: UpdateBudgetInput
): Promise<Budget> {
  const existing = await db.getFirstAsync<Budget>(
    "SELECT * FROM budgets WHERE id = ?",
    [id]
  );
  if (!existing) {
    throw new Error(`Budget ${id} not found`);
  }

  const updated = {
    amount: input.amount ?? existing.amount,
    period: input.period ?? existing.period,
    rollover: input.rollover !== undefined ? (input.rollover ? 1 : 0) : existing.rollover,
  };

  await db.runAsync(
    `UPDATE budgets SET amount = ?, period = ?, rollover = ? WHERE id = ?`,
    [updated.amount, updated.period, updated.rollover, id]
  );

  const budget = await db.getFirstAsync<Budget>(
    "SELECT * FROM budgets WHERE id = ?",
    [id]
  );
  return budget!;
}

export async function deleteBudget(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  await db.runAsync("DELETE FROM budgets WHERE id = ?", [id]);
}

export async function getTransactionsForBudget(
  db: SQLiteDatabase,
  categoryId: string,
  periodStart: string,
  periodEnd: string
): Promise<TransactionWithDetails[]> {
  return db.getAllAsync<TransactionWithDetails>(
    `SELECT t.*, a.name as account_name, c.name as category_name, c.icon as category_icon
     FROM transactions t
     LEFT JOIN accounts a ON t.account_id = a.id
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.category_id = ?
       AND t.type = 'expense'
       AND t.date >= ? AND t.date <= ?
     ORDER BY t.date DESC`,
    [categoryId, periodStart, periodEnd]
  );
}
