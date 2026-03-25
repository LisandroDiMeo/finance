import type { SQLiteDatabase } from "expo-sqlite";
import { randomUUID } from "expo-crypto";
import type {
  RecurringTransaction,
  CreateRecurringInput,
  UpdateRecurringInput,
} from "@/src/types";
import { getDueDates, calculateNextDate, getMonthlyTotal } from "@/src/utils/recurring";

export async function getAllRecurring(
  db: SQLiteDatabase
): Promise<RecurringTransaction[]> {
  return db.getAllAsync<RecurringTransaction>(
    "SELECT * FROM recurring_transactions ORDER BY next_date ASC"
  );
}

export async function getActiveRecurring(
  db: SQLiteDatabase
): Promise<RecurringTransaction[]> {
  return db.getAllAsync<RecurringTransaction>(
    "SELECT * FROM recurring_transactions WHERE is_active = 1 ORDER BY next_date ASC"
  );
}

export async function getRecurringById(
  db: SQLiteDatabase,
  id: string
): Promise<RecurringTransaction | null> {
  return db.getFirstAsync<RecurringTransaction>(
    "SELECT * FROM recurring_transactions WHERE id = ?",
    [id]
  );
}

export async function createRecurring(
  db: SQLiteDatabase,
  input: CreateRecurringInput
): Promise<RecurringTransaction> {
  const id = randomUUID();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO recurring_transactions (id, account_id, category_id, amount, type, description, frequency, next_date, end_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.account_id,
      input.category_id ?? null,
      input.amount,
      input.type,
      input.description,
      input.frequency,
      input.next_date,
      input.end_date ?? null,
      now,
    ]
  );

  const row = await db.getFirstAsync<RecurringTransaction>(
    "SELECT * FROM recurring_transactions WHERE id = ?",
    [id]
  );
  return row!;
}

export async function updateRecurring(
  db: SQLiteDatabase,
  id: string,
  input: UpdateRecurringInput
): Promise<RecurringTransaction> {
  const existing = await db.getFirstAsync<RecurringTransaction>(
    "SELECT * FROM recurring_transactions WHERE id = ?",
    [id]
  );
  if (!existing) {
    throw new Error(`Recurring transaction ${id} not found`);
  }

  const updated = {
    account_id: input.account_id ?? existing.account_id,
    category_id:
      input.category_id !== undefined ? input.category_id : existing.category_id,
    amount: input.amount ?? existing.amount,
    type: input.type ?? existing.type,
    description: input.description ?? existing.description,
    frequency: input.frequency ?? existing.frequency,
    next_date: input.next_date ?? existing.next_date,
    end_date: input.end_date !== undefined ? input.end_date : existing.end_date,
    is_active: input.is_active ?? existing.is_active,
  };

  await db.runAsync(
    `UPDATE recurring_transactions
     SET account_id = ?, category_id = ?, amount = ?, type = ?, description = ?,
         frequency = ?, next_date = ?, end_date = ?, is_active = ?
     WHERE id = ?`,
    [
      updated.account_id,
      updated.category_id,
      updated.amount,
      updated.type,
      updated.description,
      updated.frequency,
      updated.next_date,
      updated.end_date,
      updated.is_active,
      id,
    ]
  );

  const row = await db.getFirstAsync<RecurringTransaction>(
    "SELECT * FROM recurring_transactions WHERE id = ?",
    [id]
  );
  return row!;
}

export async function deleteRecurring(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  const existing = await db.getFirstAsync<RecurringTransaction>(
    "SELECT * FROM recurring_transactions WHERE id = ?",
    [id]
  );
  if (!existing) {
    throw new Error(`Recurring transaction ${id} not found`);
  }

  await db.runAsync("DELETE FROM recurring_transactions WHERE id = ?", [id]);
}

export async function deactivateRecurring(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  await db.runAsync(
    "UPDATE recurring_transactions SET is_active = 0 WHERE id = ?",
    [id]
  );
}

export async function processRecurring(
  db: SQLiteDatabase,
  today: string
): Promise<number> {
  const dueRules = await db.getAllAsync<RecurringTransaction>(
    `SELECT * FROM recurring_transactions
     WHERE is_active = 1 AND next_date <= ?`,
    [today]
  );

  let totalCreated = 0;

  for (const rule of dueRules) {
    const dueDates = getDueDates(
      rule.next_date,
      rule.frequency,
      today,
      rule.end_date
    );

    if (dueDates.length === 0) continue;

    await db.withTransactionAsync(async () => {
      for (const date of dueDates) {
        const txnId = randomUUID();
        const now = new Date().toISOString();

        await db.runAsync(
          `INSERT INTO transactions (id, account_id, category_id, amount, type, description, date, is_recurring, recurring_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
          [
            txnId,
            rule.account_id,
            rule.category_id,
            rule.amount,
            rule.type,
            rule.description,
            date,
            rule.id,
            now,
            now,
          ]
        );

        const balanceDelta =
          rule.type === "income" ? rule.amount : -rule.amount;
        await db.runAsync(
          "UPDATE accounts SET balance = balance + ?, updated_at = ? WHERE id = ?",
          [balanceDelta, now, rule.account_id]
        );

        totalCreated++;
      }

      // Advance next_date past the last materialized date
      const lastDate = dueDates[dueDates.length - 1];
      const newNextDate = calculateNextDate(lastDate, rule.frequency);

      // Deactivate if past end_date
      if (rule.end_date && newNextDate > rule.end_date) {
        await db.runAsync(
          "UPDATE recurring_transactions SET next_date = ?, is_active = 0 WHERE id = ?",
          [newNextDate, rule.id]
        );
      } else {
        await db.runAsync(
          "UPDATE recurring_transactions SET next_date = ? WHERE id = ?",
          [newNextDate, rule.id]
        );
      }
    });
  }

  return totalCreated;
}

export async function getUpcoming(
  db: SQLiteDatabase,
  days: number
): Promise<RecurringTransaction[]> {
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + days);
  const targetStr = targetDate.toISOString().split("T")[0];

  return db.getAllAsync<RecurringTransaction>(
    `SELECT * FROM recurring_transactions
     WHERE is_active = 1 AND next_date <= ?
     ORDER BY next_date ASC`,
    [targetStr]
  );
}

export async function getMonthlyRecurringTotal(
  db: SQLiteDatabase
): Promise<{ income: number; expense: number }> {
  const active = await getActiveRecurring(db);

  let income = 0;
  let expense = 0;

  for (const rule of active) {
    const monthly = getMonthlyTotal(rule.amount, rule.frequency);
    if (rule.type === "income") {
      income += monthly;
    } else {
      expense += monthly;
    }
  }

  return { income: Math.round(income * 100) / 100, expense: Math.round(expense * 100) / 100 };
}
