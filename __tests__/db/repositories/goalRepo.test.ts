import * as goalRepo from "@/src/db/repositories/goalRepo";

const mockGoals = [
  {
    id: "goal-1",
    name: "Emergency Fund",
    target_amount: 10000,
    current_amount: 5000,
    target_date: "2026-12-31",
    account_id: null,
    icon: "flag",
    color: "#F97316",
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "goal-2",
    name: "Vacation",
    target_amount: 3000,
    current_amount: 1500,
    target_date: null,
    account_id: null,
    icon: "airplane",
    color: "#3B82F6",
    created_at: "2026-02-01T00:00:00.000Z",
  },
];

const createMockDb = () => ({
  getAllAsync: jest.fn().mockResolvedValue(mockGoals),
  getFirstAsync: jest.fn().mockResolvedValue(mockGoals[0]),
  runAsync: jest.fn().mockResolvedValue({ changes: 1 }),
  withTransactionAsync: jest.fn(async (fn: () => Promise<void>) => fn()),
});

describe("goalRepo", () => {
  describe("getAllGoals", () => {
    it("queries all goals ordered by created_at DESC", async () => {
      const db = createMockDb();
      const result = await goalRepo.getAllGoals(db as any);

      expect(db.getAllAsync).toHaveBeenCalledWith(
        "SELECT * FROM goals ORDER BY created_at DESC"
      );
      expect(result).toEqual(mockGoals);
    });
  });

  describe("getGoalById", () => {
    it("queries goal by id", async () => {
      const db = createMockDb();
      const result = await goalRepo.getGoalById(db as any, "goal-1");

      expect(db.getFirstAsync).toHaveBeenCalledWith(
        "SELECT * FROM goals WHERE id = ?",
        ["goal-1"]
      );
      expect(result).toEqual(mockGoals[0]);
    });
  });

  describe("createGoal", () => {
    it("inserts a new goal and returns it", async () => {
      const db = createMockDb();
      const input = {
        name: "New Car",
        target_amount: 25000,
        current_amount: 1000,
        icon: "car",
        color: "#3B82F6",
      };

      const result = await goalRepo.createGoal(db as any, input);

      expect(db.runAsync).toHaveBeenCalledTimes(1);
      const [sql, params] = db.runAsync.mock.calls[0];
      expect(sql).toContain("INSERT INTO goals");
      expect(params[1]).toBe("New Car");
      expect(params[2]).toBe(25000);
      expect(params[3]).toBe(1000);
      expect(result).toEqual(mockGoals[0]); // returns getFirstAsync result
    });

    it("defaults current_amount to 0", async () => {
      const db = createMockDb();
      await goalRepo.createGoal(db as any, {
        name: "Test",
        target_amount: 1000,
      });

      const params = db.runAsync.mock.calls[0][1];
      expect(params[3]).toBe(0); // current_amount
    });
  });

  describe("updateGoal", () => {
    it("throws if goal not found", async () => {
      const db = createMockDb();
      db.getFirstAsync.mockResolvedValueOnce(null);

      await expect(
        goalRepo.updateGoal(db as any, "nonexistent", { name: "Test" })
      ).rejects.toThrow("Goal nonexistent not found");
    });

    it("merges input with existing values", async () => {
      const db = createMockDb();
      await goalRepo.updateGoal(db as any, "goal-1", { name: "Updated" });

      expect(db.runAsync).toHaveBeenCalledTimes(1);
      const params = db.runAsync.mock.calls[0][1];
      expect(params[0]).toBe("Updated"); // name updated
      expect(params[1]).toBe(10000); // target_amount kept
    });
  });

  describe("deleteGoal", () => {
    it("deletes goal by id", async () => {
      const db = createMockDb();
      await goalRepo.deleteGoal(db as any, "goal-1");

      expect(db.runAsync).toHaveBeenCalledWith(
        "DELETE FROM goals WHERE id = ?",
        ["goal-1"]
      );
    });
  });

  describe("addFunds", () => {
    it("throws if amount is not positive", async () => {
      const db = createMockDb();
      await expect(goalRepo.addFunds(db as any, "goal-1", 0)).rejects.toThrow(
        "Amount must be greater than 0"
      );
      await expect(
        goalRepo.addFunds(db as any, "goal-1", -100)
      ).rejects.toThrow("Amount must be greater than 0");
    });

    it("throws if goal not found", async () => {
      const db = createMockDb();
      db.getFirstAsync.mockResolvedValueOnce(null);

      await expect(
        goalRepo.addFunds(db as any, "nonexistent", 100)
      ).rejects.toThrow("Goal nonexistent not found");
    });

    it("updates current_amount atomically", async () => {
      const db = createMockDb();
      await goalRepo.addFunds(db as any, "goal-1", 500);

      expect(db.withTransactionAsync).toHaveBeenCalledTimes(1);
      expect(db.runAsync).toHaveBeenCalledWith(
        "UPDATE goals SET current_amount = current_amount + ? WHERE id = ?",
        [500, "goal-1"]
      );
    });
  });

  describe("withdrawFunds", () => {
    it("throws if amount is not positive", async () => {
      const db = createMockDb();
      await expect(
        goalRepo.withdrawFunds(db as any, "goal-1", 0)
      ).rejects.toThrow("Amount must be greater than 0");
    });

    it("throws if insufficient funds", async () => {
      const db = createMockDb();
      // mockGoals[0].current_amount is 5000
      await expect(
        goalRepo.withdrawFunds(db as any, "goal-1", 6000)
      ).rejects.toThrow("Insufficient funds");
    });

    it("updates current_amount atomically when sufficient", async () => {
      const db = createMockDb();
      await goalRepo.withdrawFunds(db as any, "goal-1", 1000);

      expect(db.withTransactionAsync).toHaveBeenCalledTimes(1);
      expect(db.runAsync).toHaveBeenCalledWith(
        "UPDATE goals SET current_amount = current_amount - ? WHERE id = ?",
        [1000, "goal-1"]
      );
    });
  });
});
