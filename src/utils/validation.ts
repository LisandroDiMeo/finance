import { z } from "zod";

export const accountSchema = z.object({
  name: z.string().min(1, "Account name is required").max(100),
  type: z.enum([
    "checking",
    "savings",
    "credit_card",
    "investment",
    "crypto",
    "cash",
  ]),
  balance: z.coerce.number().default(0),
  currency: z.string().default("USD"),
  color: z.string().optional(),
  icon: z.string().optional(),
});

export const transactionSchema = z.object({
  account_id: z.string().min(1, "Account is required"),
  category_id: z.string().optional(),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  type: z.enum(["income", "expense", "transfer"]),
  description: z.string().optional(),
  notes: z.string().optional(),
  date: z.string().min(1, "Date is required"),
  to_account_id: z.string().optional(),
});

export const transactionSplitSchema = z.object({
  category_id: z.string().optional(),
  amount: z.coerce.number().positive("Split amount must be greater than 0"),
  description: z.string().optional(),
});

export const budgetSchema = z.object({
  category_id: z.string().min(1, "Category is required"),
  amount: z.coerce.number().positive("Budget amount must be greater than 0"),
  period: z.enum(["monthly", "weekly", "yearly"]),
  rollover: z.boolean().default(false),
  start_date: z.string().min(1, "Start date is required"),
});

export const recurringSchema = z.object({
  account_id: z.string().min(1, "Account is required"),
  category_id: z.string().optional(),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  type: z.enum(["income", "expense"]),
  description: z.string().min(1, "Description is required"),
  frequency: z.enum(["daily", "weekly", "biweekly", "monthly", "yearly"]),
  next_date: z.string().min(1, "Start date is required"),
  end_date: z.string().optional(),
});

export const goalSchema = z.object({
  name: z.string().min(1, "Goal name is required").max(100),
  target_amount: z.coerce
    .number()
    .positive("Target amount must be greater than 0"),
  current_amount: z.coerce.number().min(0).default(0),
  target_date: z.string().optional(),
  account_id: z.string().optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(50),
  icon: z.string().optional(),
  color: z.string().optional(),
  type: z.enum(["income", "expense"]),
  parent_id: z.string().optional(),
});

export type AccountFormData = z.infer<typeof accountSchema>;
export type TransactionFormData = z.infer<typeof transactionSchema>;
export type BudgetFormData = z.infer<typeof budgetSchema>;
export type RecurringFormData = z.infer<typeof recurringSchema>;
export type GoalFormData = z.infer<typeof goalSchema>;
export type CategoryFormData = z.infer<typeof categorySchema>;
