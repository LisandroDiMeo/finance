import {
  accountSchema,
  transactionSchema,
  budgetSchema,
  recurringSchema,
  goalSchema,
  categorySchema,
} from "@/src/utils/validation";

describe("accountSchema", () => {
  it("accepts valid account data", () => {
    const result = accountSchema.safeParse({
      name: "Checking",
      type: "checking",
      balance: 1000,
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = accountSchema.safeParse({
      name: "",
      type: "checking",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid account type", () => {
    const result = accountSchema.safeParse({
      name: "Test",
      type: "invalid_type",
    });
    expect(result.success).toBe(false);
  });

  it("defaults balance to 0", () => {
    const result = accountSchema.parse({
      name: "Test",
      type: "savings",
    });
    expect(result.balance).toBe(0);
  });

  it("defaults currency to USD", () => {
    const result = accountSchema.parse({
      name: "Test",
      type: "cash",
    });
    expect(result.currency).toBe("USD");
  });

  it("accepts all valid account types", () => {
    const types = [
      "checking",
      "savings",
      "credit_card",
      "investment",
      "crypto",
      "cash",
    ];
    for (const type of types) {
      const result = accountSchema.safeParse({ name: "Test", type });
      expect(result.success).toBe(true);
    }
  });
});

describe("transactionSchema", () => {
  it("accepts valid transaction data", () => {
    const result = transactionSchema.safeParse({
      account_id: "acc-1",
      amount: 50,
      type: "expense",
      date: "2026-03-15",
    });
    expect(result.success).toBe(true);
  });

  it("rejects zero amount", () => {
    const result = transactionSchema.safeParse({
      account_id: "acc-1",
      amount: 0,
      type: "expense",
      date: "2026-03-15",
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative amount", () => {
    const result = transactionSchema.safeParse({
      account_id: "acc-1",
      amount: -10,
      type: "income",
      date: "2026-03-15",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing account_id", () => {
    const result = transactionSchema.safeParse({
      amount: 50,
      type: "expense",
      date: "2026-03-15",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing date", () => {
    const result = transactionSchema.safeParse({
      account_id: "acc-1",
      amount: 50,
      type: "expense",
      date: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("budgetSchema", () => {
  it("accepts valid budget data", () => {
    const result = budgetSchema.safeParse({
      category_id: "cat-1",
      amount: 500,
      period: "monthly",
      start_date: "2026-03-01",
    });
    expect(result.success).toBe(true);
  });

  it("defaults rollover to false", () => {
    const result = budgetSchema.parse({
      category_id: "cat-1",
      amount: 500,
      period: "monthly",
      start_date: "2026-03-01",
    });
    expect(result.rollover).toBe(false);
  });

  it("rejects invalid period", () => {
    const result = budgetSchema.safeParse({
      category_id: "cat-1",
      amount: 500,
      period: "biweekly",
      start_date: "2026-03-01",
    });
    expect(result.success).toBe(false);
  });
});

describe("recurringSchema", () => {
  it("accepts valid recurring data", () => {
    const result = recurringSchema.safeParse({
      account_id: "acc-1",
      amount: 15,
      type: "expense",
      description: "Netflix",
      frequency: "monthly",
      next_date: "2026-04-01",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty description", () => {
    const result = recurringSchema.safeParse({
      account_id: "acc-1",
      amount: 15,
      type: "expense",
      description: "",
      frequency: "monthly",
      next_date: "2026-04-01",
    });
    expect(result.success).toBe(false);
  });
});

describe("goalSchema", () => {
  it("accepts valid goal data", () => {
    const result = goalSchema.safeParse({
      name: "Vacation",
      target_amount: 2000,
    });
    expect(result.success).toBe(true);
  });

  it("defaults current_amount to 0", () => {
    const result = goalSchema.parse({
      name: "Vacation",
      target_amount: 2000,
    });
    expect(result.current_amount).toBe(0);
  });

  it("rejects empty name", () => {
    const result = goalSchema.safeParse({
      name: "",
      target_amount: 2000,
    });
    expect(result.success).toBe(false);
  });
});

describe("categorySchema", () => {
  it("accepts valid category data", () => {
    const result = categorySchema.safeParse({
      name: "Groceries",
      type: "expense",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid type", () => {
    const result = categorySchema.safeParse({
      name: "Test",
      type: "both",
    });
    expect(result.success).toBe(false);
  });
});
