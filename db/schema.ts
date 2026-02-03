import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const urls = pgTable("urls", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  originalUrl: text("original_url").notNull().unique(),
  shortCode: text("short_code").notNull().unique(),
  clicks: integer().default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
});
