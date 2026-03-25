import type { SQLiteDatabase } from "expo-sqlite";
import { randomUUID } from "expo-crypto";
import type {
  Transaction,
  TransactionWithDetails,
  CreateTransactionInput,
  UpdateTransactionInput,
  TransactionFilters,
  TransactionSplit,
} from "@/src/types";

export async function getAllTransactions(
  db: SQLiteDatabase,
  filters?: TransactionFilters,
  limit: number = 50,
  offset: number = 0
): Promise<TransactionWithDetails[]> {
  let query = `
    SELECT t.*, a.name as account_name, c.name as category_name, c.icon as category_icon
    FROM transactions t
    LEFT JOIN accounts a ON t.account_id = a.id
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE 1=1
  `;
  const params: (string | number)[] = [];

  if (filters?.account_id) {
    query += " AND t.account_id = ?";
    params.push(filters.account_id);
  }
  if (filters?.category_id) {
    query += " AND t.category_id = ?";
    params.push(filters.category_id);
  }
  if (filters?.type) {
    query += " AND t.type = ?";
    params.push(filters.type);
  }
  if (filters?.date_from) {
    query += " AND t.date >= ?";
    params.push(filters.date_from);
  }
  if (filters?.date_to) {
    query += " AND t.date <= ?";
    params.push(filters.date_to);
  }
  if (filters?.search) {
    query += " AND (t.description LIKE ? OR t.notes LIKE ?)";
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  query += " ORDER BY t.date DESC, t.created_at DESC LIMIT ? OFFSET ?";
  params.push(limit, offset);

  const transactions = await db.getAllAsync<TransactionWithDetails>(
    query,
    params
  );

  // Load tags for each transaction
  for (const txn of transactions) {
    const tags = await db.getAllAsync<{ tag: string }>(
      "SELECT tag FROM transaction_tags WHERE transaction_id = ?",
      [txn.id]
    );
    txn.tags = tags.map((t) => t.tag);
  }

  return transactions;
}

export async function getTransactionById(
  db: SQLiteDatabase,
  id: string
): Promise<TransactionWithDetails | null> {
  const txn = await db.getFirstAsync<TransactionWithDetails>(
    `SELECT t.*, a.name as account_name, c.name as category_name, c.icon as category_icon
     FROM transactions t
     LEFT JOIN accounts a ON t.account_id = a.id
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.id = ?`,
    [id]
  );

  if (!txn) return null;

  const tags = await db.getAllAsync<{ tag: string }>(
    "SELECT tag FROM transaction_tags WHERE transaction_id = ?",
    [id]
  );
  txn.tags = tags.map((t) => t.tag);

  const splits = await db.getAllAsync<TransactionSplit>(
    "SELECT * FROM transaction_splits WHERE transaction_id = ?",
    [id]
  );
  txn.splits = splits;

  return txn;
}

export async function createTransaction(
  db: SQLiteDatabase,
  input: CreateTransactionInput
): Promise<Transaction> {
  const id = randomUUID();
  const now = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    // Insert the transaction
    await db.runAsync(
      `INSERT INTO transactions (id, account_id, category_id, amount, type, description, notes, date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.account_id,
        input.category_id ?? null,
        input.amount,
        input.type,
        input.description ?? null,
        input.notes ?? null,
        input.date,
        now,
        now,
      ]
    );

    // Update account balance
    const balanceDelta =
      input.type === "income" ? input.amount : -input.amount;
    await db.runAsync(
      "UPDATE accounts SET balance = balance + ?, updated_at = ? WHERE id = ?",
      [balanceDelta, now, input.account_id]
    );

    // Handle transfer: debit source, credit destination
    if (input.type === "transfer" && input.to_account_id) {
      await db.runAsync(
        "UPDATE accounts SET balance = balance + ?, updated_at = ? WHERE id = ?",
        [input.amount, now, input.to_account_id]
      );
    }

    // Add tags
    if (input.tags?.length) {
      for (const tag of input.tags) {
        await db.runAsync(
          "INSERT INTO transaction_tags (transaction_id, tag) VALUES (?, ?)",
          [id, tag]
        );
      }
    }

    // Add splits
    if (input.splits?.length) {
      for (const split of input.splits) {
        await db.runAsync(
          `INSERT INTO transaction_splits (id, transaction_id, category_id, amount, description)
           VALUES (?, ?, ?, ?, ?)`,
          [
            randomUUID(),
            id,
            split.category_id ?? null,
            split.amount,
            split.description ?? null,
          ]
        );
      }
    }
  });

  const txn = await db.getFirstAsync<Transaction>(
    "SELECT * FROM transactions WHERE id = ?",
    [id]
  );
  return txn!;
}

export async function updateTransaction(
  db: SQLiteDatabase,
  id: string,
  input: UpdateTransactionInput
): Promise<Transaction> {
  const existing = await db.getFirstAsync<Transaction>(
    "SELECT * FROM transactions WHERE id = ?",
    [id]
  );
  if (!existing) {
    throw new Error(`Transaction ${id} not found`);
  }

  const now = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    // Reverse old balance effect
    const oldDelta =
      existing.type === "income" ? -existing.amount : existing.amount;
    await db.runAsync(
      "UPDATE accounts SET balance = balance + ?, updated_at = ? WHERE id = ?",
      [oldDelta, now, existing.account_id]
    );

    // Apply updates
    const updated = {
      account_id: input.account_id ?? existing.account_id,
      category_id:
        input.category_id !== undefined
          ? input.category_id
          : existing.category_id,
      amount: input.amount ?? existing.amount,
      type: input.type ?? existing.type,
      description:
        input.description !== undefined
          ? input.description
          : existing.description,
      notes: input.notes !== undefined ? input.notes : existing.notes,
      date: input.date ?? existing.date,
    };

    await db.runAsync(
      `UPDATE transactions SET account_id = ?, category_id = ?, amount = ?, type = ?,
       description = ?, notes = ?, date = ?, updated_at = ?
       WHERE id = ?`,
      [
        updated.account_id,
        updated.category_id,
        updated.amount,
        updated.type,
        updated.description,
        updated.notes,
        updated.date,
        now,
        id,
      ]
    );

    // Apply new balance effect
    const newDelta =
      updated.type === "income" ? updated.amount : -updated.amount;
    await db.runAsync(
      "UPDATE accounts SET balance = balance + ?, updated_at = ? WHERE id = ?",
      [newDelta, now, updated.account_id]
    );
  });

  const txn = await db.getFirstAsync<Transaction>(
    "SELECT * FROM transactions WHERE id = ?",
    [id]
  );
  return txn!;
}

export async function deleteTransaction(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  const existing = await db.getFirstAsync<Transaction>(
    "SELECT * FROM transactions WHERE id = ?",
    [id]
  );
  if (!existing) {
    throw new Error(`Transaction ${id} not found`);
  }

  const now = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    // Reverse balance effect
    const reverseDelta =
      existing.type === "income" ? -existing.amount : existing.amount;
    await db.runAsync(
      "UPDATE accounts SET balance = balance + ?, updated_at = ? WHERE id = ?",
      [reverseDelta, now, existing.account_id]
    );

    // Delete tags and splits (CASCADE should handle this, but be explicit)
    await db.runAsync(
      "DELETE FROM transaction_tags WHERE transaction_id = ?",
      [id]
    );
    await db.runAsync(
      "DELETE FROM transaction_splits WHERE transaction_id = ?",
      [id]
    );
    await db.runAsync("DELETE FROM transactions WHERE id = ?", [id]);
  });
}

export async function addTag(
  db: SQLiteDatabase,
  transactionId: string,
  tag: string
): Promise<void> {
  await db.runAsync(
    "INSERT OR IGNORE INTO transaction_tags (transaction_id, tag) VALUES (?, ?)",
    [transactionId, tag]
  );
}

export async function removeTag(
  db: SQLiteDatabase,
  transactionId: string,
  tag: string
): Promise<void> {
  await db.runAsync(
    "DELETE FROM transaction_tags WHERE transaction_id = ? AND tag = ?",
    [transactionId, tag]
  );
}

export async function getTransactionsByDateRange(
  db: SQLiteDatabase,
  startDate: string,
  endDate: string
): Promise<Transaction[]> {
  return db.getAllAsync<Transaction>(
    "SELECT * FROM transactions WHERE date >= ? AND date <= ? ORDER BY date DESC",
    [startDate, endDate]
  );
}
