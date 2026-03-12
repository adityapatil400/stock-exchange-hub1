import { pgTable, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { stocksTable } from "./stocks";

export const priceHistoryTable = pgTable("price_history", {
  id: serial("id").primaryKey(),
  stockId: integer("stock_id").notNull().references(() => stocksTable.id, { onDelete: "cascade" }),
  price: real("price").notNull(),
  volume: integer("volume").notNull().default(0),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});
