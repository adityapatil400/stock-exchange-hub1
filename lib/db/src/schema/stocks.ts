import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const stocksTable = pgTable("stocks", {
  id: serial("id").primaryKey(),
  symbol: text("symbol").notNull().unique(),
  name: text("name").notNull(),
  currentPrice: real("current_price").notNull(),
  previousClose: real("previous_close").notNull(),
  high52w: real("high_52w").notNull().default(0),
  low52w: real("low_52w").notNull().default(0),
  volume: integer("volume").notNull().default(0),
  avgVolume: integer("avg_volume").notNull().default(0),
  marketCap: real("market_cap").notNull().default(0),
  sector: text("sector").notNull().default("Technology"),
  description: text("description").notNull().default(""),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertStockSchema = createInsertSchema(stocksTable).omit({ id: true, updatedAt: true });
export type InsertStock = z.infer<typeof insertStockSchema>;
export type Stock = typeof stocksTable.$inferSelect;
