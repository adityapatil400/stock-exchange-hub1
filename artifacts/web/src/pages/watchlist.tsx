import { useGetWatchlist, useRemoveFromWatchlist } from "@workspace/api-client-react";
import { getAuthOptions, formatCurrency, formatPercent } from "@/lib/utils";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { StarOff, TrendingUp, TrendingDown, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Watchlist() {
  const authOpts = getAuthOptions();
  const { data: stocks, isLoading } = useGetWatchlist({ ...authOpts, query: { refetchInterval: 30000 } });
  const removeWatch = useRemoveFromWatchlist({ ...authOpts });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleRemove = async (e: React.MouseEvent, symbol: string) => {
    e.preventDefault(); // prevent link navigation
    try {
      await removeWatch.mutateAsync({ symbol });
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
      toast({ title: "Removed", description: `${symbol} removed from watchlist` });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Failed to remove item" });
    }
  };

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground">Watchlist</h1>
        <p className="text-muted-foreground mt-1">Keep an eye on your favorite stocks.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array(4).fill(0).map((_, i) => <div key={i} className="h-40 bg-card rounded-2xl animate-pulse" />)}
        </div>
      ) : !stocks || stocks.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-white/5">
          <Eye className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
          <h2 className="text-xl font-medium mb-2">Watchlist Empty</h2>
          <p className="text-muted-foreground mb-6">You aren't tracking any stocks right now.</p>
          <Link href="/stocks" className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors">
            Browse Markets
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {stocks.map(stock => {
            const isUp = stock.changePercent >= 0;
            return (
              <Link key={stock.symbol} href={`/stocks/${stock.symbol}`}>
                <Card className="bg-card border-white/5 hover:border-white/20 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer group">
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-display font-bold text-xl text-foreground group-hover:text-primary transition-colors">{stock.symbol}</h3>
                        <p className="text-xs text-muted-foreground line-clamp-1">{stock.name}</p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => handleRemove(e, stock.symbol)}
                      >
                        <StarOff className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex items-end justify-between mt-6">
                      <div className="text-2xl font-bold number-font text-foreground">
                        {formatCurrency(stock.currentPrice)}
                      </div>
                      <div className={`flex items-center font-medium text-sm px-2 py-1 rounded-md ${isUp ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                        {isUp ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                        {formatPercent(stock.changePercent)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
