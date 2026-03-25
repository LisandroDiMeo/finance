import {
  processRecurring,
  getMonthlyRecurringTotal,
} from "@/src/db/repositories/recurringRepo";
import type { RecurringTransaction } from "@/src/types";

const mockRule = (overrides: Partial<RecurringTransaction> = {}): RecurringTransaction => ({
  id: "rec-1",
  account_id: "acc-1",
  category_id: "cat-1",
  amount: 50,
  type: "expense",
  description: "Netflix",
  frequency: "monthly",
  next_date: "2026-03-25",
  end_date: null,
  is_active: 1,
  created_at: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

function createMockDb(rules: RecurringTransaction[] = []) {
  const insertedTxns: Record<string, unknown>[] = [];
  const balanceUpdates: Record<string, unknown>[] = [];
  const recurringUpdates: Record<string, unknown>[] = [];

  const db = {
    getAllAsync: jest.fn().mockImplementation((query: string) => {
      if (query.includes("recurring_transactions") && query.includes("is_active = 1")) {
        return Promise.resolve(rules.filter((r) => r.is_active === 1 && r.next_date <= "2026-03-25"));
      }
      // For getActiveRecurring (no date filter)
      if (query.includes("recurring_transactions") && query.includes("is_active = 1")) {
        return Promise.resolve(rules.filter((r) => r.is_active === 1));
      }
      return Promise.resolve(rules);
    }),
    runAsync: jest.fn().mockImplementation((query: string, params: unknown[]) => {
      if (query.includes("INSERT INTO transactions")) {
        insertedTxns.push({ query, params });
      } else if (query.includes("UPDATE accounts")) {
        balanceUpdates.push({ query, params });
      } else if (query.includes("UPDATE recurring_transactions")) {
        recurringUpdates.push({ query, params });
      }
      return Promise.resolve({ changes: 1 });
    }),
    getFirstAsync: jest.fn().mockResolvedValue(null),
    withTransactionAsync: jest.fn().mockImplementation(async (fn: () => Promise<void>) => {
      await fn();
    }),
    _insertedTxns: insertedTxns,
    _balanceUpdates: balanceUpdates,
    _recurringUpdates: recurringUpdates,
  };

  return db;
}

describe("processRecurring", () => {
  it("returns 0 when no active rules exist", async () => {
    const db = createMockDb([]);
    const count = await processRecurring(db as any, "2026-03-25");
    expect(count).toBe(0);
    expect(db.runAsync).not.toHaveBeenCalled();
  });

  it("creates a transaction for a rule due today", async () => {
    const db = createMockDb([mockRule({ next_date: "2026-03-25" })]);
    const count = await processRecurring(db as any, "2026-03-25");

    expect(count).toBe(1);
    // Should insert 1 transaction
    expect(db._insertedTxns).toHaveLength(1);
    const txnParams = db._insertedTxns[0].params as unknown[];
    expect(txnParams[1]).toBe("acc-1"); // account_id
    expect(txnParams[3]).toBe(50); // amount
    expect(txnParams[4]).toBe("expense"); // type
    expect(txnParams[6]).toBe("2026-03-25"); // date

    // Should update balance (expense = negative)
    expect(db._balanceUpdates).toHaveLength(1);
    const balParams = db._balanceUpdates[0].params as unknown[];
    expect(balParams[0]).toBe(-50);

    // Should advance next_date
    expect(db._recurringUpdates).toHaveLength(1);
    const recParams = db._recurringUpdates[0].params as unknown[];
    expect(recParams[0]).toBe("2026-04-25"); // next month
  });

  it("backfills multiple missed daily occurrences", async () => {
    const db = createMockDb([
      mockRule({ frequency: "daily", next_date: "2026-03-22" }),
    ]);
    const count = await processRecurring(db as any, "2026-03-25");

    // 22, 23, 24, 25 = 4 transactions
    expect(count).toBe(4);
    expect(db._insertedTxns).toHaveLength(4);
    expect(db._balanceUpdates).toHaveLength(4);

    // next_date should advance to 2026-03-26
    const recParams = db._recurringUpdates[0].params as unknown[];
    expect(recParams[0]).toBe("2026-03-26");
  });

  it("creates income transactions with positive balance delta", async () => {
    const db = createMockDb([
      mockRule({ type: "income", next_date: "2026-03-25", amount: 3000 }),
    ]);
    const count = await processRecurring(db as any, "2026-03-25");

    expect(count).toBe(1);
    const balParams = db._balanceUpdates[0].params as unknown[];
    expect(balParams[0]).toBe(3000); // positive for income
  });

  it("deactivates rule when next_date exceeds end_date", async () => {
    const db = createMockDb([
      mockRule({
        frequency: "monthly",
        next_date: "2026-03-25",
        end_date: "2026-03-31",
      }),
    ]);
    const count = await processRecurring(db as any, "2026-03-25");

    expect(count).toBe(1);
    // The update should set is_active = 0
    const updateQuery = (db._recurringUpdates[0] as any).query as string;
    expect(updateQuery).toContain("is_active = 0");
  });

  it("skips rules with next_date already in the future", async () => {
    const db = createMockDb([mockRule({ next_date: "2026-04-01" })]);
    // getAllAsync returns empty since next_date > today
    db.getAllAsync.mockResolvedValueOnce([]);

    const count = await processRecurring(db as any, "2026-03-25");
    expect(count).toBe(0);
  });
});

describe("getMonthlyRecurringTotal", () => {
  it("sums monthly totals by type", async () => {
    const rules = [
      mockRule({ type: "expense", amount: 15, frequency: "monthly" }),
      mockRule({ id: "rec-2", type: "expense", amount: 100, frequency: "yearly" }),
      mockRule({ id: "rec-3", type: "income", amount: 5000, frequency: "monthly" }),
    ];

    const db = {
      getAllAsync: jest.fn().mockResolvedValue(rules),
    };

    const result = await getMonthlyRecurringTotal(db as any);

    // expense: 15 (monthly) + 100/12 (yearly) = 15 + 8.33 = 23.33
    expect(result.expense).toBeCloseTo(23.33, 1);
    // income: 5000
    expect(result.income).toBe(5000);
  });

  it("returns zeros when no active recurring", async () => {
    const db = { getAllAsync: jest.fn().mockResolvedValue([]) };
    const result = await getMonthlyRecurringTotal(db as any);
    expect(result).toEqual({ income: 0, expense: 0 });
  });
});
