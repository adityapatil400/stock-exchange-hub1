import { useState } from "react";
import { useGetStocks } from "@workspace/api-client-react";
import { getAuthOptions, formatCurrency, formatPercent, formatNumber } from "@/lib/utils";
import AppLayout from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { Search, Filter } from "lucide-react";
import { Link } from "wouter";

export default function Stocks() {
  const [search, setSearch] = useState("");
  const { data: stocks, isLoading } = useGetStocks({ search: search || undefined }, { 
    ...getAuthOptions(),
    query: { refetchInterval: 30000 }
  });

  return (
    <AppLayout>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Markets</h1>
          <p className="text-muted-foreground mt-1">Explore and trade available stocks.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search symbols or names..." 
            className="pl-9 bg-card border-white/10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-white/5 overflow-hidden shadow-xl shadow-black/20">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-secondary/50 border-b border-white/5 text-xs uppercase tracking-wider text-muted-foreground">
                <th className="p-4 font-medium">Symbol</th>
                <th className="p-4 font-medium hidden sm:table-cell">Name</th>
                <th className="p-4 font-medium text-right">Price</th>
                <th className="p-4 font-medium text-right">Change</th>
                <th className="p-4 font-medium text-right hidden md:table-cell">Volume</th>
                <th className="p-4 font-medium text-right hidden lg:table-cell">Market Cap</th>
                <th className="p-4 font-medium hidden xl:table-cell">Sector</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-4"><div className="h-5 w-16 bg-muted rounded"></div></td>
                    <td className="p-4 hidden sm:table-cell"><div className="h-5 w-32 bg-muted rounded"></div></td>
                    <td className="p-4"><div className="h-5 w-20 bg-muted rounded ml-auto"></div></td>
                    <td className="p-4"><div className="h-5 w-16 bg-muted rounded ml-auto"></div></td>
                    <td className="p-4 hidden md:table-cell"><div className="h-5 w-20 bg-muted rounded ml-auto"></div></td>
                    <td className="p-4 hidden lg:table-cell"><div className="h-5 w-24 bg-muted rounded ml-auto"></div></td>
                    <td className="p-4 hidden xl:table-cell"><div className="h-5 w-20 bg-muted rounded"></div></td>
                  </tr>
                ))
              ) : stocks?.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    No stocks found matching "{search}"
                  </td>
                </tr>
              ) : (
                stocks?.map(stock => (
                  <tr key={stock.symbol} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="p-4">
                      <Link href={`/stocks/${stock.symbol}`} className="font-bold text-primary group-hover:underline">
                        {stock.symbol}
                      </Link>
                    </td>
                    <td className="p-4 hidden sm:table-cell text-sm text-foreground">{stock.name}</td>
                    <td className="p-4 text-right font-medium number-font text-foreground">{formatCurrency(stock.currentPrice)}</td>
                    <td className={`p-4 text-right font-medium number-font ${stock.changePercent >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {formatPercent(stock.changePercent)}
                    </td>
                    <td className="p-4 text-right text-sm text-muted-foreground hidden md:table-cell number-font">{formatNumber(stock.volume)}</td>
                    <td className="p-4 text-right text-sm text-muted-foreground hidden lg:table-cell number-font">{formatCurrency(stock.marketCap)}</td>
                    <td className="p-4 text-sm text-muted-foreground hidden xl:table-cell">
                      <span className="px-2 py-1 bg-secondary rounded-md text-xs">{stock.sector}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
