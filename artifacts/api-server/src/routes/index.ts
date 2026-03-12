import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import stocksRouter from "./stocks.js";
import portfolioRouter from "./portfolio.js";
import transactionsRouter from "./transactions.js";
import watchlistRouter from "./watchlist.js";
import adminRouter from "./admin.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/stocks", stocksRouter);
router.use("/portfolio", portfolioRouter);
router.use("/transactions", transactionsRouter);
router.use("/watchlist", watchlistRouter);
router.use("/admin", adminRouter);

export default router;
