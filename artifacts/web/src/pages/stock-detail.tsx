import { useState } from "react";
import { useRoute } from "wouter";
import { 
  useGetStock, 
  useGetStockHistory, 
  useCreateTransaction, 
  useAddToWatchlist,
  useRemoveFromWatchlist,
  GetStockHistoryPeriod
} from "@workspace/api-client-react";
import { getAuthOptions, formatCurrency, formatPercent, formatNumber } from "@/lib/utils";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Star, TrendingUp, TrendingDown, Clock, Activity, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid 
} from "recharts";
import { format } from "date-fns";

export default function StockDetail() {
  const [, params] = useRoute("/stocks/:symbol");
  const symbol = params?.symbol || "";
  const authOpts = getAuthOptions();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [period, setPeriod] = useState<GetStockHistoryPeriod>("1m");
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState("1");

  const { data: stock, isLoading } = useGetStock(symbol, { ...authOpts, query: { refetchInterval: 10000 } });
  const { data: history } = useGetStockHistory(symbol, { period }, { ...authOpts });
  
  const createTx = useCreateTransaction({ ...authOpts });
  const addWatch = useAddToWatchlist({ ...authOpts });
  const removeWatch = useRemoveFromWatchlist({ ...authOpts });

  const isUp = (stock?.changePercent ?? 0) >= 0;
  const numQty = parseFloat(quantity) || 0;
  const estimatedTotal = numQty * (stock?.currentPrice || 0);

  const handleTrade = async () => {
    if (numQty <= 0) return;
    try {
      await createTx.mutateAsync({ data: { symbol, type: tradeType, quantity: numQty } });
      toast({ title: "Trade Executed", description: `Successfully ${tradeType === 'buy' ? 'bought' : 'sold'} ${numQty} shares of ${symbol}.` });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      setQuantity("1");
    } catch (e: any) {
      toast({ variant: "destructive", title: "Trade Failed", description: e.message || "Insufficient funds or shares." });
    }
  };

  const toggleWatchlist = async () => {
    if (!stock) return;
    try {
      if (stock.inWatchlist) {
        await removeWatch.mutateAsync({ symbol });
        toast({ title: "Removed", description: `${symbol} removed from watchlist.` });
      } else {
        await addWatch.mutateAsync({ data: { symbol } });
        toast({ title: "Added", description: `${symbol} added to watchlist.` });
      }
      queryClient.invalidateQueries({ queryKey: [`/api/stocks/${symbol}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Could not update watchlist." });
    }
  };

  if (isLoading || !stock) return <AppLayout><div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div></AppLayout>;

  return (
    <AppLayout>
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Main Content - Chart & Details */}
        <div className="flex-1 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-card p-6 rounded-2xl border border-white/5">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-4xl font-display font-bold text-foreground">{stock.symbol}</h1>
                <span className="px-3 py-1 bg-secondary rounded-md text-sm text-muted-foreground">{stock.name}</span>
              </div>
              <div className="flex items-baseline gap-3 mt-2">
                <span className="text-4xl font-bold number-font text-foreground">{formatCurrency(stock.currentPrice)}</span>
                <span className={`flex items-center text-lg font-medium ${isUp ? 'text-success' : 'text-destructive'}`}>
                  {isUp ? <TrendingUp className="w-5 h-5 mr-1" /> : <TrendingDown className="w-5 h-5 mr-1" />}
                  {formatCurrency(Math.abs(stock.change))} ({formatPercent(stock.changePercent)})
                </span>
              </div>
            </div>
            <Button 
              variant="outline" 
              className={`gap-2 ${stock.inWatchlist ? 'bg-primary/10 text-primary border-primary/30' : ''}`}
              onClick={toggleWatchlist}
              disabled={addWatch.isPending || removeWatch.isPending}
            >
              <Star className={`w-4 h-4 ${stock.inWatchlist ? 'fill-primary' : ''}`} />
              {stock.inWatchlist ? 'Following' : 'Watch'}
            </Button>
          </div>

          {/* Chart */}
          <Card className="bg-card border-white/5 p-4 rounded-2xl">
            <div className="flex justify-end mb-4 gap-2">
              {(["1d", "1w", "1m", "3m", "1y"] as const).map(p => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${period === p ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
                >
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history || []} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={isUp ? "hsl(var(--success))" : "hsl(var(--destructive))"} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={isUp ? "hsl(var(--success))" : "hsl(var(--destructive))"} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis 
                    dataKey="timestamp" 
                    tickFormatter={(tick) => format(new Date(tick), period === '1d' ? 'HH:mm' : 'MMM d')}
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis 
                    domain={['auto', 'auto']}
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(tick) => `$${tick}`}
                    width={60}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                    labelFormatter={(label) => format(new Date(label), 'MMM d, yyyy HH:mm')}
                    formatter={(value: number) => [formatCurrency(value), 'Price']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke={isUp ? "hsl(var(--success))" : "hsl(var(--destructive))"} 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorPrice)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-card p-4 rounded-xl border border-white/5">
              <div className="text-sm text-muted-foreground mb-1">Previous Close</div>
              <div className="text-lg font-medium number-font">{formatCurrency(stock.previousClose)}</div>
            </div>
            <div className="bg-card p-4 rounded-xl border border-white/5">
              <div className="text-sm text-muted-foreground mb-1">Market Cap</div>
              <div className="text-lg font-medium number-font">{formatNumber(stock.marketCap)}</div>
            </div>
            <div className="bg-card p-4 rounded-xl border border-white/5">
              <div className="text-sm text-muted-foreground mb-1">Volume</div>
              <div className="text-lg font-medium number-font">{formatNumber(stock.volume)}</div>
            </div>
            <div className="bg-card p-4 rounded-xl border border-white/5">
              <div className="text-sm text-muted-foreground mb-1">52W Range</div>
              <div className="text-lg font-medium number-font text-sm whitespace-nowrap">
                {formatCurrency(stock.low52w)} - {formatCurrency(stock.high52w)}
              </div>
            </div>
          </div>
          
          <Card className="bg-card border-white/5">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-2">About {stock.name}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{stock.description || "No description available."}</p>
            </CardContent>
          </Card>
        </div>

        {/* Trade Panel */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-card border border-white/5 rounded-2xl p-6 sticky top-24 shadow-xl">
            <div className="flex bg-secondary p-1 rounded-lg mb-6">
              <button 
                className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${tradeType === 'buy' ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-white'}`}
                onClick={() => setTradeType('buy')}
              >
                Buy
              </button>
              <button 
                className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${tradeType === 'sell' ? 'bg-purple-600 text-white shadow-sm' : 'text-muted-foreground hover:text-white'}`}
                onClick={() => setTradeType('sell')}
              >
                Sell
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Shares</label>
                <Input 
                  type="number" 
                  min="1" 
                  step="any"
                  value={quantity} 
                  onChange={(e) => setQuantity(e.target.value)}
                  className="h-14 text-2xl font-bold bg-secondary/50 border-white/10 text-right number-font"
                />
              </div>
              
              <div className="flex justify-between items-center py-2 border-t border-b border-white/5">
                <span className="text-sm text-muted-foreground">Market Price</span>
                <span className="font-medium number-font">{formatCurrency(stock.currentPrice)}</span>
              </div>

              <div className="flex justify-between items-center py-2">
                <span className="font-semibold">Estimated Total</span>
                <span className="text-xl font-bold number-font text-foreground">{formatCurrency(estimatedTotal)}</span>
              </div>

              <Button 
                className={`w-full h-12 text-lg font-semibold mt-4 shadow-lg ${tradeType === 'sell' ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-600/20' : 'shadow-primary/20'}`}
                onClick={handleTrade}
                disabled={createTx.isPending || numQty <= 0}
              >
                {createTx.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : `Review ${tradeType.toUpperCase()} Order`}
              </Button>
              
              <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" /> Real-time market execution
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
