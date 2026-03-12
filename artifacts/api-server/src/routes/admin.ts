import { Router } from "express";
import { db, usersTable, stocksTable, transactionsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth.js";
import { AdminUpdateUserBody, AdminCreateStockBody, AdminUpdateStockBody } from "@workspace/api-zod";

const router = Router();

router.get("/users", requireAdmin, async (req, res) => {
  try {
    const users = await db.select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      role: usersTable.role,
      balance: usersTable.balance,
      isActive: usersTable.isActive,
      createdAt: usersTable.createdAt,
    }).from(usersTable);
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

router.patch("/users/:userId", requireAdmin, async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const body = AdminUpdateUserBody.parse(req.body);
    const updates: Record<string, any> = {};
    if (body.role !== undefined) updates.role = body.role;
    if (body.isActive !== undefined) updates.isActive = body.isActive;
    if (body.balance !== undefined) updates.balance = body.balance;

    const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, userId)).returning();
    if (!updated) {
      res.status(404).json({ error: "Not Found", message: "User not found" });
      return;
    }
    res.json({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      balance: updated.balance,
      isActive: updated.isActive,
      createdAt: updated.createdAt,
    });
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

router.delete("/users/:userId", requireAdmin, async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    await db.delete(usersTable).where(eq(usersTable.id, userId));
    res.json({ message: "User deleted" });
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

router.post("/stocks", requireAdmin, async (req, res) => {
  try {
    const body = AdminCreateStockBody.parse(req.body);
    const [stock] = await db.insert(stocksTable).values({
      symbol: body.symbol.toUpperCase(),
      name: body.name,
      currentPrice: body.currentPrice,
      previousClose: body.currentPrice,
      high52w: body.currentPrice,
      low52w: body.currentPrice,
      sector: body.sector,
      description: body.description || "",
      marketCap: body.marketCap || 0,
    }).returning();
    res.status(201).json({
      id: stock.id,
      symbol: stock.symbol,
      name: stock.name,
      currentPrice: stock.currentPrice,
      previousClose: stock.previousClose,
      change: 0,
      changePercent: 0,
      volume: stock.volume,
      marketCap: stock.marketCap,
      sector: stock.sector,
    });
  } catch (err: any) {
    res.status(400).json({ error: "Bad Request", message: err.message });
  }
});

router.patch("/stocks/:symbol", requireAdmin, async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    const body = AdminUpdateStockBody.parse(req.body);
    const updates: Record<string, any> = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.currentPrice !== undefined) updates.currentPrice = body.currentPrice;
    if (body.sector !== undefined) updates.sector = body.sector;
    if (body.description !== undefined) updates.description = body.description;
    if (body.marketCap !== undefined) updates.marketCap = body.marketCap;

    const [updated] = await db.update(stocksTable).set(updates).where(eq(stocksTable.symbol, symbol)).returning();
    if (!updated) {
      res.status(404).json({ error: "Not Found", message: "Stock not found" });
      return;
    }
    res.json({
      id: updated.id,
      symbol: updated.symbol,
      name: updated.name,
      currentPrice: updated.currentPrice,
      previousClose: updated.previousClose,
      change: updated.currentPrice - updated.previousClose,
      changePercent: ((updated.currentPrice - updated.previousClose) / updated.previousClose) * 100,
      volume: updated.volume,
      marketCap: updated.marketCap,
      sector: updated.sector,
    });
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

router.delete("/stocks/:symbol", requireAdmin, async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    await db.delete(stocksTable).where(eq(stocksTable.symbol, symbol));
    res.json({ message: "Stock deleted" });
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

router.get("/stats", requireAdmin, async (req, res) => {
  try {
    const [users] = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
    const [activeUsers] = await db.select({ count: sql<number>`count(*)` }).from(usersTable).where(eq(usersTable.isActive, true));
    const [stocks] = await db.select({ count: sql<number>`count(*)` }).from(stocksTable);
    const [txns] = await db.select({ count: sql<number>`count(*)`, volume: sql<number>`coalesce(sum(total_amount), 0)` }).from(transactionsTable);
    const [marketCap] = await db.select({ total: sql<number>`coalesce(sum(market_cap), 0)` }).from(stocksTable);

    res.json({
      totalUsers: Number(users.count),
      activeUsers: Number(activeUsers.count),
      totalStocks: Number(stocks.count),
      totalTransactions: Number(txns.count),
      totalVolume: Number(txns.volume),
      totalMarketCap: Number(marketCap.total),
    });
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

export default router;
