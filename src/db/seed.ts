import type { SQLiteDatabase } from "expo-sqlite";
import { randomUUID } from "expo-crypto";

interface SeedCategory {
  name: string;
  icon: string;
  color: string;
  type: "income" | "expense";
}

const DEFAULT_CATEGORIES: SeedCategory[] = [
  // Expense categories
  { name: "Food & Dining", icon: "restaurant", color: "#F97316", type: "expense" },
  { name: "Groceries", icon: "cart", color: "#FB923C", type: "expense" },
  { name: "Transport", icon: "car", color: "#3B82F6", type: "expense" },
  { name: "Housing", icon: "home", color: "#8B5CF6", type: "expense" },
  { name: "Utilities", icon: "flash", color: "#EAB308", type: "expense" },
  { name: "Entertainment", icon: "game-controller", color: "#EC4899", type: "expense" },
  { name: "Shopping", icon: "bag-handle", color: "#14B8A6", type: "expense" },
  { name: "Health", icon: "medkit", color: "#EF4444", type: "expense" },
  { name: "Education", icon: "school", color: "#6366F1", type: "expense" },
  { name: "Personal Care", icon: "cut", color: "#F472B6", type: "expense" },
  { name: "Travel", icon: "airplane", color: "#0EA5E9", type: "expense" },
  { name: "Insurance", icon: "shield-checkmark", color: "#64748B", type: "expense" },
  { name: "Subscriptions", icon: "repeat", color: "#A855F7", type: "expense" },
  { name: "Gifts & Donations", icon: "gift", color: "#F43F5E", type: "expense" },
  { name: "Pets", icon: "paw", color: "#D97706", type: "expense" },
  { name: "Taxes", icon: "document-text", color: "#475569", type: "expense" },
  { name: "Fees & Charges", icon: "card", color: "#78716C", type: "expense" },
  { name: "Other Expense", icon: "ellipsis-horizontal", color: "#9CA3AF", type: "expense" },
  // Income categories
  { name: "Salary", icon: "briefcase", color: "#22C55E", type: "income" },
  { name: "Freelance", icon: "laptop", color: "#10B981", type: "income" },
  { name: "Investments", icon: "trending-up", color: "#059669", type: "income" },
  { name: "Rental Income", icon: "business", color: "#16A34A", type: "income" },
  { name: "Gifts Received", icon: "gift", color: "#4ADE80", type: "income" },
  { name: "Refunds", icon: "return-down-back", color: "#86EFAC", type: "income" },
  { name: "Other Income", icon: "ellipsis-horizontal", color: "#6EE7B7", type: "income" },
];

export async function seedCategories(db: SQLiteDatabase): Promise<void> {
  const existing = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM categories"
  );

  if (existing && existing.count > 0) {
    return;
  }

  for (let i = 0; i < DEFAULT_CATEGORIES.length; i++) {
    const cat = DEFAULT_CATEGORIES[i];
    await db.runAsync(
      `INSERT INTO categories (id, name, icon, color, type, is_custom, sort_order)
       VALUES (?, ?, ?, ?, ?, 0, ?)`,
      [randomUUID(), cat.name, cat.icon, cat.color, cat.type, i]
    );
  }
}

export async function seedDefaultSettings(db: SQLiteDatabase): Promise<void> {
  const defaults: Record<string, string> = {
    currency: "USD",
    theme: "system",
    date_format: "MM/dd/yyyy",
    start_of_week: "0",
    notifications_enabled: "true",
    onboarding_complete: "false",
  };

  for (const [key, value] of Object.entries(defaults)) {
    await db.runAsync(
      `INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`,
      [key, value]
    );
  }
}
