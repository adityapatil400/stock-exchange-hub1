import { useGetPortfolioSummary, useGetTransactions, useGetStocks } from "@workspace/api-client-react";
import { getAuthOptions, formatCurrency, formatPercent } from "@/lib/utils";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { Wallet, TrendingUp, TrendingDown, ArrowRight, Activity, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function Dashboard() {
  const authOpts = getAuthOptions();
  
  const { data: summary, isLoading: isLoadingSummary } = useGetPortfolioSummary({ ...authOpts });
  const { data: recentTxs, isLoading: isLoadingTx } = useGetTransactions({ page: 1, limit: 5 }, { ...authOpts });
  const { data: stocks, isLoading: isLoadingStocks } = useGetStocks(undefined, { 
    ...authOpts,
    query: { refetchInterval: 30000 } // Poll every 30s
  });

  const isUp = (summary?.dayChangePercent ?? 0) >= 0;

  if (isLoadingSummary || isLoadingTx || isLoadingStocks) {
    return (
      <AppLayout>
        <div className="animate-pulse space-y-8">
          <div className="h-10 w-48 bg-muted rounded-lg"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-card rounded-2xl"></div>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-96 bg-card rounded-2xl"></div>
            <div className="h-96 bg-card rounded-2xl"></div>
          </div>
        </div>
      </AppLayout>
    );
  }

  const topMovers = stocks ? [...stocks].sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent)).slice(0, 4) : [];

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back. Here's your market overview.</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass-panel border-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Wallet className="w-16 h-16 text-primary" />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display number-font text-foreground">
                {formatCurrency(summary?.totalValue || 0)}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-card border-white/5 relative overflow-hidden">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Day's Change</CardTitle>
              {isUp ? <TrendingUp className="w-4 h-4 text-success" /> : <TrendingDown className="w-4 h-4 text-destructive" />}
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold font-display number-font text-foreground">
                  {formatCurrency(Math.abs(summary?.dayChange || 0))}
                </span>
                <span className={`text-sm font-medium px-2 py-1 rounded-full ${isUp ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                  {formatPercent(summary?.dayChangePercent || 0)}
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-card border-white/5 relative overflow-hidden">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Cash Balance</CardTitle>
              <DollarSign className="w-4 h-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display number-font text-foreground">
                {formatCurrency(summary?.balance || 0)}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
           <Card className="bg-card border-white/5 relative overflow-hidden">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Gain/Loss</CardTitle>
              <Activity className="w-4 h-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold font-display number-font text-foreground">
                   {formatCurrency(Math.abs(summary?.totalGainLoss || 0))}
                </span>
                <span className={`text-sm font-medium px-2 py-1 rounded-full ${(summary?.totalGainLoss || 0) >= 0 ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                  {formatPercent(summary?.totalGainLossPercent || 0)}
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Market Movers */}
        <Card className="lg:col-span-2 bg-card border-white/5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Market Movers</CardTitle>
            <Link href="/stocks" className="text-sm text-primary hover:underline flex items-center">
              View all <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {topMovers.map(stock => (
                <Link key={stock.symbol} href={`/stocks/${stock.symbol}`}>
                  <div className="p-4 rounded-xl border border-white/5 bg-secondary/30 hover:bg-secondary transition-colors cursor-pointer group">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="font-bold text-foreground">{stock.symbol}</div>
                        <div className="text-xs text-muted-foreground line-clamp-1">{stock.name}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold number-font">{formatCurrency(stock.currentPrice)}</div>
                        <div className={`text-sm number-font ${stock.changePercent >= 0 ? 'text-success' : 'text-destructive'}`}>
                          {formatPercent(stock.changePercent)}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="bg-card border-white/5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Link href="/transactions" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              History
            </Link>
          </CardHeader>
          <CardContent className="px-0">
            {recentTxs?.transactions.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">No recent transactions.</div>
            ) : (
              <div className="divide-y divide-white/5">
                {recentTxs?.transactions.map(tx => (
                  <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${tx.type === 'buy' ? 'bg-primary/10 text-primary' : 'bg-purple-500/10 text-purple-400'}`}>
                        {tx.type.toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-foreground">{tx.symbol}</div>
                        <div className="text-xs text-muted-foreground">{format(new Date(tx.createdAt), 'MMM d, h:mm a')}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium number-font text-foreground">
                        {tx.type === 'buy' ? '-' : '+'}{formatCurrency(tx.totalAmount)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {tx.quantity} @ {formatCurrency(tx.price)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
