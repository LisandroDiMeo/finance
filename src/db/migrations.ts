import type { SQLiteDatabase } from "expo-sqlite";
import { SCHEMA_VERSION, CREATE_TABLES_V1 } from "./schema";
import { seedCategories, seedDefaultSettings } from "./seed";

export async function migrateDb(db: SQLiteDatabase): Promise<void> {
  const result = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version"
  );
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion >= SCHEMA_VERSION) {
    return;
  }

  if (currentVersion < 1) {
    await db.execAsync(CREATE_TABLES_V1);
    await seedCategories(db);
    await seedDefaultSettings(db);
  }

  // Future migrations go here:
  // if (currentVersion < 2) { ... }

  await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
}
