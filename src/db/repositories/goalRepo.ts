import type { SQLiteDatabase } from "expo-sqlite";
import { randomUUID } from "expo-crypto";
import type {
  Goal,
  CreateGoalInput,
  UpdateGoalInput,
} from "@/src/types";

async function getOrCreateSavingsCategory(db: SQLiteDatabase): Promise<string> {
  const existing = await db.getFirstAsync<{ id: string }>(
    "SELECT id FROM categories WHERE name = 'Savings Goal' AND type = 'expense'"
  );
  if (existing) return existing.id;

  const id = randomUUID();
  await db.runAsync(
    `INSERT INTO categories (id, name, icon, color, type, is_custom, sort_order)
     VALUES (?, 'Savings Goal', 'wallet', '#22C55E', 'expense', 0, 99)`,
    [id]
  );
  return id;
}

export async function getAllGoals(
  db: SQLiteDatabase
): Promise<Goal[]> {
  return db.getAllAsync<Goal>(
    "SELECT * FROM goals ORDER BY created_at DESC"
  );
}

export async function getGoalById(
  db: SQLiteDatabase,
  id: string
): Promise<Goal | null> {
  return db.getFirstAsync<Goal>(
    "SELECT * FROM goals WHERE id = ?",
    [id]
  );
}

export async function createGoal(
  db: SQLiteDatabase,
  input: CreateGoalInput
): Promise<Goal> {
  const id = randomUUID();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO goals (id, name, target_amount, current_amount, target_date, account_id, icon, color, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.name,
      input.target_amount,
      input.current_amount ?? 0,
      input.target_date ?? null,
      input.account_id ?? null,
      input.icon ?? null,
      input.color ?? null,
      now,
    ]
  );

  const goal = await getGoalById(db, id);
  return goal!;
}

export async function updateGoal(
  db: SQLiteDatabase,
  id: string,
  input: UpdateGoalInput
): Promise<Goal> {
  const existing = await getGoalById(db, id);
  if (!existing) {
    throw new Error(`Goal ${id} not found`);
  }

  const updated = {
    name: input.name ?? existing.name,
    target_amount: input.target_amount ?? existing.target_amount,
    current_amount: input.current_amount ?? existing.current_amount,
    target_date:
      input.target_date !== undefined
        ? input.target_date
        : existing.target_date,
    account_id:
      input.account_id !== undefined
        ? input.account_id
        : existing.account_id,
    icon: input.icon !== undefined ? input.icon : existing.icon,
    color: input.color !== undefined ? input.color : existing.color,
  };

  await db.runAsync(
    `UPDATE goals SET name = ?, target_amount = ?, current_amount = ?, target_date = ?, account_id = ?, icon = ?, color = ?
     WHERE id = ?`,
    [
      updated.name,
      updated.target_amount,
      updated.current_amount,
      updated.target_date,
      updated.account_id,
      updated.icon,
      updated.color,
      id,
    ]
  );

  return (await getGoalById(db, id))!;
}

export async function deleteGoal(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  await db.runAsync("DELETE FROM goals WHERE id = ?", [id]);
}

export async function addFunds(
  db: SQLiteDatabase,
  id: string,
  amount: number
): Promise<Goal> {
  if (amount <= 0) {
    throw new Error("Amount must be greater than 0");
  }

  let goal: Goal | null = null;

  await db.withTransactionAsync(async () => {
    const existing = await getGoalById(db, id);
    if (!existing) {
      throw new Error(`Goal ${id} not found`);
    }

    await db.runAsync(
      "UPDATE goals SET current_amount = current_amount + ? WHERE id = ?",
      [amount, id]
    );

    if (existing.account_id) {
      const categoryId = await getOrCreateSavingsCategory(db);
      const txnId = randomUUID();
      const now = new Date().toISOString();
      const date = now.split("T")[0];

      await db.runAsync(
        `INSERT INTO transactions (id, account_id, category_id, amount, type, description, date, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'expense', ?, ?, ?, ?)`,
        [txnId, existing.account_id, categoryId, amount, `Savings: ${existing.name}`, date, now, now]
      );

      await db.runAsync(
        "UPDATE accounts SET balance = balance - ?, updated_at = ? WHERE id = ?",
        [amount, now, existing.account_id]
      );
    }

    goal = await getGoalById(db, id);
  });

  return goal!;
}

export async function withdrawFunds(
  db: SQLiteDatabase,
  id: string,
  amount: number
): Promise<Goal> {
  if (amount <= 0) {
    throw new Error("Amount must be greater than 0");
  }

  let goal: Goal | null = null;

  await db.withTransactionAsync(async () => {
    const existing = await getGoalById(db, id);
    if (!existing) {
      throw new Error(`Goal ${id} not found`);
    }

    if (existing.current_amount < amount) {
      throw new Error("Insufficient funds");
    }

    await db.runAsync(
      "UPDATE goals SET current_amount = current_amount - ? WHERE id = ?",
      [amount, id]
    );

    if (existing.account_id) {
      const categoryId = await getOrCreateSavingsCategory(db);
      const txnId = randomUUID();
      const now = new Date().toISOString();
      const date = now.split("T")[0];

      await db.runAsync(
        `INSERT INTO transactions (id, account_id, category_id, amount, type, description, date, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'income', ?, ?, ?, ?)`,
        [txnId, existing.account_id, categoryId, amount, `Goal withdrawal: ${existing.name}`, date, now, now]
      );

      await db.runAsync(
        "UPDATE accounts SET balance = balance + ?, updated_at = ? WHERE id = ?",
        [amount, now, existing.account_id]
      );
    }

    goal = await getGoalById(db, id);
  });

  return goal!;
}
