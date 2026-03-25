import type { SQLiteDatabase } from "expo-sqlite";
import { randomUUID } from "expo-crypto";
import type {
  Account,
  AccountType,
  CreateAccountInput,
  UpdateAccountInput,
} from "@/src/types";

// Account types that count as assets (positive balance increases net worth)
const ASSET_TYPES: AccountType[] = [
  "checking",
  "savings",
  "investment",
  "crypto",
  "cash",
];

export async function getAllAccounts(
  db: SQLiteDatabase
): Promise<Account[]> {
  return db.getAllAsync<Account>(
    "SELECT * FROM accounts WHERE is_archived = 0 ORDER BY type, name"
  );
}

export async function getAccountById(
  db: SQLiteDatabase,
  id: string
): Promise<Account | null> {
  return db.getFirstAsync<Account>(
    "SELECT * FROM accounts WHERE id = ?",
    [id]
  );
}

export async function createAccount(
  db: SQLiteDatabase,
  input: CreateAccountInput
): Promise<Account> {
  const id = randomUUID();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO accounts (id, name, type, balance, currency, color, icon, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.name,
      input.type,
      input.balance ?? 0,
      input.currency ?? "USD",
      input.color ?? null,
      input.icon ?? null,
      now,
      now,
    ]
  );

  const account = await getAccountById(db, id);
  return account!;
}

export async function updateAccount(
  db: SQLiteDatabase,
  id: string,
  input: UpdateAccountInput
): Promise<Account> {
  const existing = await getAccountById(db, id);
  if (!existing) {
    throw new Error(`Account ${id} not found`);
  }

  const updated = {
    name: input.name ?? existing.name,
    type: input.type ?? existing.type,
    balance: input.balance ?? existing.balance,
    currency: input.currency ?? existing.currency,
    color: input.color !== undefined ? input.color : existing.color,
    icon: input.icon !== undefined ? input.icon : existing.icon,
    updated_at: new Date().toISOString(),
  };

  await db.runAsync(
    `UPDATE accounts SET name = ?, type = ?, balance = ?, currency = ?, color = ?, icon = ?, updated_at = ?
     WHERE id = ?`,
    [
      updated.name,
      updated.type,
      updated.balance,
      updated.currency,
      updated.color,
      updated.icon,
      updated.updated_at,
      id,
    ]
  );

  return (await getAccountById(db, id))!;
}

export async function deleteAccount(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  await db.runAsync(
    "UPDATE accounts SET is_archived = 1, updated_at = ? WHERE id = ?",
    [new Date().toISOString(), id]
  );
}

export async function getNetWorth(db: SQLiteDatabase): Promise<number> {
  const accounts = await getAllAccounts(db);
  return accounts.reduce((total, account) => {
    if (ASSET_TYPES.includes(account.type)) {
      return total + account.balance;
    }
    // Credit cards: balance represents debt (subtract)
    return total - Math.abs(account.balance);
  }, 0);
}

export async function getAccountsByType(
  db: SQLiteDatabase,
  type: AccountType
): Promise<Account[]> {
  return db.getAllAsync<Account>(
    "SELECT * FROM accounts WHERE type = ? AND is_archived = 0 ORDER BY name",
    [type]
  );
}

export async function updateAccountBalance(
  db: SQLiteDatabase,
  id: string,
  delta: number
): Promise<void> {
  await db.runAsync(
    "UPDATE accounts SET balance = balance + ?, updated_at = ? WHERE id = ?",
    [delta, new Date().toISOString(), id]
  );
}
