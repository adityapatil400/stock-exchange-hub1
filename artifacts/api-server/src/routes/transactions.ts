import { Router } from "express";
import { db, transactionsTable, stocksTable, usersTable, portfolioTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";
import { CreateTransactionBody } from "@workspace/api-zod";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const txns = await db
      .select({
        id: transactionsTable.id,
        userId: transactionsTable.userId,
        stockId: transactionsTable.stockId,
        type: transactionsTable.type,
        quantity: transactionsTable.quantity,
        price: transactionsTable.price,
        totalAmount: transactionsTable.totalAmount,
        createdAt: transactionsTable.createdAt,
        symbol: stocksTable.symbol,
        name: stocksTable.name,
      })
      .from(transactionsTable)
      .leftJoin(stocksTable, eq(transactionsTable.stockId, stocksTable.id))
      .where(eq(transactionsTable.userId, userId))
      .orderBy(desc(transactionsTable.createdAt))
      .limit(limit)
      .offset(offset);

    const total = await db
      .select({ count: transactionsTable.id })
      .from(transactionsTable)
      .where(eq(transactionsTable.userId, userId));

    res.json({
      transactions: txns.map(t => ({
        id: t.id,
        userId: t.userId,
        stockId: t.stockId,
        symbol: t.symbol!,
        name: t.name!,
        type: t.type,
        quantity: t.quantity,
        price: t.price,
        totalAmount: t.totalAmount,
        createdAt: t.createdAt,
      })),
      total: total.length,
      page,
      limit,
    });
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const body = CreateTransactionBody.parse(req.body);

    const [stock] = await db.select().from(stocksTable).where(eq(stocksTable.symbol, body.symbol.toUpperCase())).limit(1);
    if (!stock) {
      res.status(400).json({ error: "Bad Request", message: "Stock not found" });
      return;
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
    const totalAmount = stock.currentPrice * body.quantity;

    if (body.type === "buy") {
      if (user.balance < totalAmount) {
        res.status(400).json({ error: "Bad Request", message: "Insufficient balance" });
        return;
      }

      await db.update(usersTable).set({ balance: user.balance - totalAmount }).where(eq(usersTable.id, userId));

      const [existing] = await db.select().from(portfolioTable)
        .where(and(eq(portfolioTable.userId, userId), eq(portfolioTable.stockId, stock.id)))
        .limit(1);

      if (existing) {
        const newQty = existing.quantity + body.quantity;
        const newAvg = ((existing.avgBuyPrice * existing.quantity) + totalAmount) / newQty;
        await db.update(portfolioTable)
          .set({ quantity: newQty, avgBuyPrice: newAvg, updatedAt: new Date() })
          .where(eq(portfolioTable.id, existing.id));
      } else {
        await db.insert(portfolioTable).values({
          userId,
          stockId: stock.id,
          quantity: body.quantity,
          avgBuyPrice: stock.currentPrice,
        });
      }
    } else {
      const [holding] = await db.select().from(portfolioTable)
        .where(and(eq(portfolioTable.userId, userId), eq(portfolioTable.stockId, stock.id)))
        .limit(1);

      if (!holding || holding.quantity < body.quantity) {
        res.status(400).json({ error: "Bad Request", message: "Insufficient shares" });
        return;
      }

      await db.update(usersTable).set({ balance: user.balance + totalAmount }).where(eq(usersTable.id, userId));
      const newQty = holding.quantity - body.quantity;
      await db.update(portfolioTable)
        .set({ quantity: newQty, updatedAt: new Date() })
        .where(eq(portfolioTable.id, holding.id));
    }

    const [txn] = await db.insert(transactionsTable).values({
      userId,
      stockId: stock.id,
      type: body.type,
      quantity: body.quantity,
      price: stock.currentPrice,
      totalAmount,
    }).returning();

    res.status(201).json({
      id: txn.id,
      userId: txn.userId,
      stockId: txn.stockId,
      symbol: stock.symbol,
      name: stock.name,
      type: txn.type,
      quantity: txn.quantity,
      price: txn.price,
      totalAmount: txn.totalAmount,
      createdAt: txn.createdAt,
    });
  } catch (err: any) {
    res.status(400).json({ error: "Bad Request", message: err.message });
  }
});

export default router;
