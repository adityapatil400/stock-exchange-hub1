import { useGetPortfolio } from "@workspace/api-client-react";
import { getAuthOptions, formatCurrency, formatPercent } from "@/lib/utils";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function PortfolioPage() {
  const { data: portfolio, isLoading } = useGetPortfolio({ ...getAuthOptions(), query: { refetchInterval: 30000 } });

  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#f43f5e', '#6366f1', '#ec4899'];

  const chartData = portfolio?.holdings.map(h => ({
    name: h.symbol,
    value: h.currentValue
  })).filter(h => h.value > 0) || [];

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground">Your Portfolio</h1>
        <p className="text-muted-foreground mt-1">Manage your holdings and track performance.</p>
      </div>

      {isLoading ? (
        <div className="animate-pulse h-96 bg-card rounded-2xl"></div>
      ) : !portfolio || portfolio.holdings.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-white/5">
          <h2 className="text-xl font-medium mb-2">No Holdings Yet</h2>
          <p className="text-muted-foreground mb-6">Start trading to build your portfolio.</p>
          <Link href="/stocks" className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors">
            Explore Markets
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2">
            <div className="bg-card rounded-2xl border border-white/5 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-secondary/50 border-b border-white/5 text-xs uppercase tracking-wider text-muted-foreground">
                      <th className="p-4 font-medium">Asset</th>
                      <th className="p-4 font-medium text-right">Shares</th>
                      <th className="p-4 font-medium text-right">Avg Price</th>
                      <th className="p-4 font-medium text-right">Current</th>
                      <th className="p-4 font-medium text-right">Total Value</th>
                      <th className="p-4 font-medium text-right">Total Return</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {portfolio.holdings.map((holding) => (
                      <tr key={holding.symbol} className="hover:bg-white/[0.02] transition-colors">
                        <td className="p-4">
                          <Link href={`/stocks/${holding.symbol}`} className="font-bold text-foreground hover:text-primary transition-colors">
                            {holding.symbol}
                          </Link>
                          <div className="text-xs text-muted-foreground">{holding.name}</div>
                        </td>
                        <td className="p-4 text-right font-medium number-font text-foreground">{holding.quantity}</td>
                        <td className="p-4 text-right text-sm text-muted-foreground number-font">{formatCurrency(holding.avgBuyPrice)}</td>
                        <td className="p-4 text-right font-medium number-font text-foreground">{formatCurrency(holding.currentPrice)}</td>
                        <td className="p-4 text-right font-bold number-font text-foreground">{formatCurrency(holding.currentValue)}</td>
                        <td className="p-4 text-right">
                          <div className={`font-medium number-font ${holding.gainLoss >= 0 ? 'text-success' : 'text-destructive'}`}>
                            {formatCurrency(holding.gainLoss)}
                          </div>
                          <div className={`text-xs number-font ${holding.gainLoss >= 0 ? 'text-success' : 'text-destructive'}`}>
                            {formatPercent(holding.gainLossPercent)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div>
            <Card className="bg-card border-white/5 sticky top-24">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-6">Allocation</h3>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3 mt-4">
                  {chartData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="font-medium">{entry.name}</span>
                      </div>
                      <span className="text-muted-foreground number-font">
                        {((entry.value / portfolio.totalValue) * 100).toFixed(1)}%
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between text-sm pt-3 border-t border-white/5">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                      <span className="font-medium text-muted-foreground">Cash</span>
                    </div>
                    <span className="text-muted-foreground number-font">
                       {((portfolio.balance / (portfolio.totalValue + portfolio.balance)) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
