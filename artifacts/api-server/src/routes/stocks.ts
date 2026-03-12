import { Router } from "express";
import { db, stocksTable, priceHistoryTable, watchlistTable } from "@workspace/db";
import { eq, ilike, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { search, sector } = req.query as { search?: string; sector?: string };
    let query = db.select().from(stocksTable);
    const conditions = [];
    if (search) conditions.push(ilike(stocksTable.symbol, `%${search}%`));
    if (sector) conditions.push(eq(stocksTable.sector, sector));

    let stocks;
    if (conditions.length > 0) {
      stocks = await db.select().from(stocksTable).where(and(...conditions));
    } else {
      stocks = await db.select().from(stocksTable);
    }

    res.json(stocks.map(s => ({
      id: s.id,
      symbol: s.symbol,
      name: s.name,
      currentPrice: s.currentPrice,
      previousClose: s.previousClose,
      change: s.currentPrice - s.previousClose,
      changePercent: ((s.currentPrice - s.previousClose) / s.previousClose) * 100,
      volume: s.volume,
      marketCap: s.marketCap,
      sector: s.sector,
    })));
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

router.get("/:symbol", requireAuth, async (req, res) => {
  try {
    const { symbol } = req.params;
    const [stock] = await db.select().from(stocksTable).where(eq(stocksTable.symbol, symbol.toUpperCase())).limit(1);
    if (!stock) {
      res.status(404).json({ error: "Not Found", message: "Stock not found" });
      return;
    }
    const watchlistEntry = await db.select().from(watchlistTable)
      .where(and(eq(watchlistTable.userId, req.user!.userId), eq(watchlistTable.stockId, stock.id)))
      .limit(1);

    res.json({
      id: stock.id,
      symbol: stock.symbol,
      name: stock.name,
      currentPrice: stock.currentPrice,
      previousClose: stock.previousClose,
      change: stock.currentPrice - stock.previousClose,
      changePercent: ((stock.currentPrice - stock.previousClose) / stock.previousClose) * 100,
      volume: stock.volume,
      marketCap: stock.marketCap,
      sector: stock.sector,
      high52w: stock.high52w,
      low52w: stock.low52w,
      avgVolume: stock.avgVolume,
      description: stock.description,
      inWatchlist: watchlistEntry.length > 0,
    });
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

router.get("/:symbol/history", async (req, res) => {
  try {
    const { symbol } = req.params;
    const { period = "1m" } = req.query as { period?: string };
    const [stock] = await db.select().from(stocksTable).where(eq(stocksTable.symbol, symbol.toUpperCase())).limit(1);
    if (!stock) {
      res.status(404).json({ error: "Not Found", message: "Stock not found" });
      return;
    }

    const history = await db.select().from(priceHistoryTable)
      .where(eq(priceHistoryTable.stockId, stock.id))
      .orderBy(priceHistoryTable.timestamp);

    const now = new Date();
    const cutoff = new Date(now);
    if (period === "1d") cutoff.setDate(now.getDate() - 1);
    else if (period === "1w") cutoff.setDate(now.getDate() - 7);
    else if (period === "1m") cutoff.setMonth(now.getMonth() - 1);
    else if (period === "3m") cutoff.setMonth(now.getMonth() - 3);
    else if (period === "1y") cutoff.setFullYear(now.getFullYear() - 1);

    const filtered = history.filter(h => new Date(h.timestamp) >= cutoff);
    res.json(filtered.map(h => ({
      timestamp: h.timestamp,
      price: h.price,
      volume: h.volume,
    })));
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

export default router;
