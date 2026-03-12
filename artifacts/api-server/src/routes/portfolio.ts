import { Router } from "express";
import { db, portfolioTable, stocksTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const holdings = await db
      .select({
        stockId: portfolioTable.stockId,
        quantity: portfolioTable.quantity,
        avgBuyPrice: portfolioTable.avgBuyPrice,
        symbol: stocksTable.symbol,
        name: stocksTable.name,
        currentPrice: stocksTable.currentPrice,
      })
      .from(portfolioTable)
      .leftJoin(stocksTable, eq(portfolioTable.stockId, stocksTable.id))
      .where(eq(portfolioTable.userId, userId));

    const [user] = await db.select({ balance: usersTable.balance }).from(usersTable).where(eq(usersTable.id, userId));

    const mapped = holdings
      .filter(h => h.quantity > 0 && h.symbol)
      .map(h => {
        const currentValue = h.currentPrice! * h.quantity;
        const invested = h.avgBuyPrice * h.quantity;
        const gainLoss = currentValue - invested;
        const gainLossPercent = invested > 0 ? (gainLoss / invested) * 100 : 0;
        return {
          stockId: h.stockId,
          symbol: h.symbol!,
          name: h.name!,
          quantity: h.quantity,
          avgBuyPrice: h.avgBuyPrice,
          currentPrice: h.currentPrice!,
          currentValue,
          gainLoss,
          gainLossPercent,
        };
      });

    const totalValue = mapped.reduce((sum, h) => sum + h.currentValue, 0) + (user?.balance ?? 0);
    const totalInvested = mapped.reduce((sum, h) => sum + h.avgBuyPrice * h.quantity, 0);
    const totalGainLoss = mapped.reduce((sum, h) => sum + h.gainLoss, 0);
    const totalGainLossPercent = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

    res.json({
      holdings: mapped,
      balance: user?.balance ?? 0,
      totalValue,
      totalInvested,
      totalGainLoss,
      totalGainLossPercent,
    });
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

router.get("/summary", requireAuth, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const holdings = await db
      .select({
        quantity: portfolioTable.quantity,
        avgBuyPrice: portfolioTable.avgBuyPrice,
        currentPrice: stocksTable.currentPrice,
        previousClose: stocksTable.previousClose,
      })
      .from(portfolioTable)
      .leftJoin(stocksTable, eq(portfolioTable.stockId, stocksTable.id))
      .where(eq(portfolioTable.userId, userId));

    const [user] = await db.select({ balance: usersTable.balance }).from(usersTable).where(eq(usersTable.id, userId));

    const active = holdings.filter(h => h.quantity > 0);
    const portfolioValue = active.reduce((sum, h) => sum + (h.currentPrice ?? 0) * h.quantity, 0);
    const prevPortfolioValue = active.reduce((sum, h) => sum + (h.previousClose ?? 0) * h.quantity, 0);
    const dayChange = portfolioValue - prevPortfolioValue;
    const dayChangePercent = prevPortfolioValue > 0 ? (dayChange / prevPortfolioValue) * 100 : 0;
    const totalInvested = active.reduce((sum, h) => sum + h.avgBuyPrice * h.quantity, 0);
    const totalGainLoss = portfolioValue - totalInvested;
    const totalGainLossPercent = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;
    const totalValue = portfolioValue + (user?.balance ?? 0);

    res.json({
      totalValue,
      dayChange,
      dayChangePercent,
      totalGainLoss,
      totalGainLossPercent,
      balance: user?.balance ?? 0,
      holdingsCount: active.length,
    });
  } catch (err: any) {
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

export default router;
