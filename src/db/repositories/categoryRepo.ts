import type { SQLiteDatabase } from "expo-sqlite";
import { randomUUID } from "expo-crypto";
import type { Category, CategoryType, CreateCategoryInput } from "@/src/types";

export async function getAllCategories(
  db: SQLiteDatabase
): Promise<Category[]> {
  return db.getAllAsync<Category>(
    "SELECT * FROM categories ORDER BY sort_order"
  );
}

export async function getCategoriesByType(
  db: SQLiteDatabase,
  type: CategoryType
): Promise<Category[]> {
  return db.getAllAsync<Category>(
    "SELECT * FROM categories WHERE type = ? ORDER BY sort_order",
    [type]
  );
}

export async function getCategoryById(
  db: SQLiteDatabase,
  id: string
): Promise<Category | null> {
  return db.getFirstAsync<Category>(
    "SELECT * FROM categories WHERE id = ?",
    [id]
  );
}

export async function searchCategories(
  db: SQLiteDatabase,
  query: string
): Promise<Category[]> {
  return db.getAllAsync<Category>(
    "SELECT * FROM categories WHERE name LIKE ? ORDER BY sort_order",
    [`%${query}%`]
  );
}

export async function createCategory(
  db: SQLiteDatabase,
  input: CreateCategoryInput
): Promise<Category> {
  const id = randomUUID();
  const maxOrder = await db.getFirstAsync<{ max_order: number }>(
    "SELECT MAX(sort_order) as max_order FROM categories"
  );

  await db.runAsync(
    `INSERT INTO categories (id, name, icon, color, type, parent_id, is_custom, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
    [
      id,
      input.name,
      input.icon ?? null,
      input.color ?? null,
      input.type,
      input.parent_id ?? null,
      (maxOrder?.max_order ?? 0) + 1,
    ]
  );

  return (await getCategoryById(db, id))!;
}

export async function deleteCategory(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  // Only allow deleting custom categories
  const category = await getCategoryById(db, id);
  if (!category || !category.is_custom) {
    throw new Error("Cannot delete default categories");
  }

  // Check if any transactions use this category
  const usage = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM transactions WHERE category_id = ?",
    [id]
  );

  if (usage && usage.count > 0) {
    throw new Error(
      "Cannot delete category with existing transactions. Reassign them first."
    );
  }

  await db.runAsync("DELETE FROM categories WHERE id = ?", [id]);
}
