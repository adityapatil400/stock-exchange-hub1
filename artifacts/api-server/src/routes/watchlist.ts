import { Router } from "express";
import { db, watchlistTable, stocksTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";
import { AddToWatchlistBody } from "@workspace/api-zod";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const items = await db
      .select({
        id: stocksTable.id,
        symbol: stocksTable.symbol,
        name: stocksTable.name,
        currentPrice: stocksTable.currentPrice,
        previousClose: stocksTable.previousClose,
        volume: stocksTable.volume,
        marketCap: stocksTable.marketCap,
        sector: stocksTable.sector,
      })
      .from(watchlistTable)
      .leftJoin(stocksTable, eq(watchlistTable.stockId, stocksTable.id))
      .where(eq(watchlistTable.userId, userId));

    res.json(items.map(s => ({
      id: s.id!,
      symbol: s.symbol!,
      name: s.name!,
      currentPrice: s.currentPrice!,
      previousClose: s.previousClose!,
      change: s.currentPrice! - s.previousClose!,
      changePercent: ((s.currentPrice! - s.previousClose!) / s.previousClose!) * 100,
      volume: s.volume!,
      marketCap: s.marketCap!,
      sector: s.sector!,
    })));
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const body = AddToWatchlistBody.parse(req.body);
    const [stock] = await db.select().from(stocksTable).where(eq(stocksTable.symbol, body.symbol.toUpperCase())).limit(1);
    if (!stock) {
      res.status(404).json({ error: "Not Found", message: "Stock not found" });
      return;
    }
    const [existing] = await db.select().from(watchlistTable)
      .where(and(eq(watchlistTable.userId, userId), eq(watchlistTable.stockId, stock.id)))
      .limit(1);
    if (!existing) {
      await db.insert(watchlistTable).values({ userId, stockId: stock.id });
    }
    res.status(201).json({ message: "Added to watchlist" });
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

router.delete("/:symbol", requireAuth, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const { symbol } = req.params;
    const [stock] = await db.select().from(stocksTable).where(eq(stocksTable.symbol, symbol.toUpperCase())).limit(1);
    if (stock) {
      await db.delete(watchlistTable)
        .where(and(eq(watchlistTable.userId, userId), eq(watchlistTable.stockId, stock.id)));
    }
    res.json({ message: "Removed from watchlist" });
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

export default router;
