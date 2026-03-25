import type { SQLiteDatabase } from "expo-sqlite";
import * as budgetRepo from "@/src/db/repositories/budgetRepo";

// Mock expo-crypto
jest.mock("expo-crypto", () => ({
  randomUUID: () => "mock-uuid-123",
}));

// Create a mock database
function createMockDb() {
  const db = {
    getAllAsync: jest.fn().mockResolvedValue([]),
    getFirstAsync: jest.fn().mockResolvedValue(null),
    runAsync: jest.fn().mockResolvedValue(undefined),
    withTransactionAsync: jest.fn(async (fn: () => Promise<void>) => fn()),
  } as unknown as SQLiteDatabase;
  return db;
}

describe("budgetRepo", () => {
  let db: SQLiteDatabase;

  beforeEach(() => {
    db = createMockDb();
    jest.clearAllMocks();
  });

  describe("getAllBudgets", () => {
    it("queries budgets with category join", async () => {
      const mockBudgets = [
        {
          id: "b1",
          category_id: "c1",
          amount: 500,
          period: "monthly",
          rollover: 0,
          start_date: "2026-03-01",
          created_at: "2026-03-01",
          category_name: "Food",
          category_icon: "restaurant",
        },
      ];
      (db.getAllAsync as jest.Mock).mockResolvedValue(mockBudgets);

      const result = await budgetRepo.getAllBudgets(db);
      expect(result).toEqual(mockBudgets);
      expect(db.getAllAsync).toHaveBeenCalledWith(
        expect.stringContaining("SELECT b.*, c.name as category_name")
      );
    });
  });

  describe("getBudgetById", () => {
    it("returns budget with category details", async () => {
      const mockBudget = {
        id: "b1",
        category_id: "c1",
        amount: 500,
        period: "monthly",
        category_name: "Food",
      };
      (db.getFirstAsync as jest.Mock).mockResolvedValue(mockBudget);

      const result = await budgetRepo.getBudgetById(db, "b1");
      expect(result).toEqual(mockBudget);
      expect(db.getFirstAsync).toHaveBeenCalledWith(
        expect.stringContaining("WHERE b.id = ?"),
        ["b1"]
      );
    });

    it("returns null for non-existent budget", async () => {
      (db.getFirstAsync as jest.Mock).mockResolvedValue(null);
      const result = await budgetRepo.getBudgetById(db, "nonexistent");
      expect(result).toBeNull();
    });
  });

  describe("getAllWithSpent", () => {
    it("queries budgets with spent calculation", async () => {
      const mockRows = [
        {
          id: "b1",
          category_id: "c1",
          amount: 500,
          period: "monthly",
          rollover: 0,
          start_date: "2026-03-01",
          created_at: "2026-03-01",
          category_name: "Food",
          category_icon: "restaurant",
          spent: 200,
        },
      ];
      (db.getAllAsync as jest.Mock).mockResolvedValue(mockRows);

      const result = await budgetRepo.getAllWithSpent(db, "2026-03-01", "2026-03-31");

      expect(result).toHaveLength(1);
      expect(result[0].spent).toBe(200);
      expect(result[0].remaining).toBe(300);
      expect(result[0].percentage).toBeCloseTo(0.4);
      expect(result[0].rollover_amount).toBe(0);
    });

    it("calculates rollover for budgets with rollover enabled", async () => {
      const mockRows = [
        {
          id: "b1",
          category_id: "c1",
          amount: 500,
          period: "monthly",
          rollover: 1,
          start_date: "2026-03-01",
          created_at: "2026-03-01",
          category_name: "Food",
          category_icon: "restaurant",
          spent: 200,
        },
      ];
      (db.getAllAsync as jest.Mock).mockResolvedValue(mockRows);
      // Mock previous period spent query for rollover calculation
      (db.getFirstAsync as jest.Mock).mockResolvedValue({ spent: 400 });

      const result = await budgetRepo.getAllWithSpent(db, "2026-03-01", "2026-03-31");

      expect(result).toHaveLength(1);
      // Rollover = 500 (budget) - 400 (prev spent) = 100
      expect(result[0].rollover_amount).toBe(100);
      // Effective = 500 + 100 = 600, remaining = 600 - 200 = 400
      expect(result[0].remaining).toBe(400);
    });

    it("rollover is 0 when previous period was overspent", async () => {
      const mockRows = [
        {
          id: "b1",
          category_id: "c1",
          amount: 500,
          period: "monthly",
          rollover: 1,
          start_date: "2026-03-01",
          created_at: "2026-03-01",
          category_name: "Food",
          category_icon: "restaurant",
          spent: 300,
        },
      ];
      (db.getAllAsync as jest.Mock).mockResolvedValue(mockRows);
      // Previous period overspent: 600 > 500 budget
      (db.getFirstAsync as jest.Mock).mockResolvedValue({ spent: 600 });

      const result = await budgetRepo.getAllWithSpent(db, "2026-03-01", "2026-03-31");

      expect(result[0].rollover_amount).toBe(0);
      expect(result[0].remaining).toBe(200); // 500 - 300
    });
  });

  describe("createBudget", () => {
    it("inserts budget and returns it", async () => {
      const mockCreated = {
        id: "mock-uuid-123",
        category_id: "c1",
        amount: 500,
        period: "monthly",
        rollover: 0,
        start_date: "2026-03-01",
        created_at: expect.any(String),
      };
      (db.getFirstAsync as jest.Mock).mockResolvedValue(mockCreated);

      const result = await budgetRepo.createBudget(db, {
        category_id: "c1",
        amount: 500,
        period: "monthly",
        rollover: false,
        start_date: "2026-03-01",
      });

      expect(db.runAsync).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO budgets"),
        expect.arrayContaining(["mock-uuid-123", "c1", 500, "monthly", 0, "2026-03-01"])
      );
      expect(result).toEqual(mockCreated);
    });

    it("stores rollover as 1 when enabled", async () => {
      (db.getFirstAsync as jest.Mock).mockResolvedValue({ id: "mock-uuid-123" });

      await budgetRepo.createBudget(db, {
        category_id: "c1",
        amount: 500,
        period: "monthly",
        rollover: true,
        start_date: "2026-03-01",
      });

      expect(db.runAsync).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO budgets"),
        expect.arrayContaining([1]) // rollover = 1
      );
    });
  });

  describe("updateBudget", () => {
    it("updates budget fields", async () => {
      const existing = {
        id: "b1",
        category_id: "c1",
        amount: 500,
        period: "monthly",
        rollover: 0,
      };
      (db.getFirstAsync as jest.Mock)
        .mockResolvedValueOnce(existing) // findExisting
        .mockResolvedValueOnce({ ...existing, amount: 750 }); // return updated

      const result = await budgetRepo.updateBudget(db, "b1", { amount: 750 });

      expect(db.runAsync).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE budgets SET"),
        [750, "monthly", 0, "b1"]
      );
    });

    it("throws when budget not found", async () => {
      (db.getFirstAsync as jest.Mock).mockResolvedValue(null);

      await expect(
        budgetRepo.updateBudget(db, "nonexistent", { amount: 100 })
      ).rejects.toThrow("Budget nonexistent not found");
    });
  });

  describe("deleteBudget", () => {
    it("deletes budget by id", async () => {
      await budgetRepo.deleteBudget(db, "b1");
      expect(db.runAsync).toHaveBeenCalledWith(
        "DELETE FROM budgets WHERE id = ?",
        ["b1"]
      );
    });
  });

  describe("getTransactionsForBudget", () => {
    it("queries expense transactions for category in period", async () => {
      const mockTxns = [
        { id: "t1", amount: 50, category_id: "c1", type: "expense" },
      ];
      (db.getAllAsync as jest.Mock).mockResolvedValue(mockTxns);

      const result = await budgetRepo.getTransactionsForBudget(
        db,
        "c1",
        "2026-03-01",
        "2026-03-31"
      );

      expect(result).toEqual(mockTxns);
      expect(db.getAllAsync).toHaveBeenCalledWith(
        expect.stringContaining("WHERE t.category_id = ?"),
        ["c1", "2026-03-01", "2026-03-31"]
      );
    });
  });
});
