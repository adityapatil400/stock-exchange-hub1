import { useGetTransactions } from "@workspace/api-client-react";
import { getAuthOptions, formatCurrency } from "@/lib/utils";
import AppLayout from "@/components/layout/AppLayout";
import { format } from "date-fns";
import { ArrowDownLeft, ArrowUpRight, Search } from "lucide-react";
import { useState } from "react";

export default function Transactions() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetTransactions({ page, limit: 50 }, { ...getAuthOptions() });

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground">Transaction History</h1>
        <p className="text-muted-foreground mt-1">Review your past trades and activity.</p>
      </div>

      <div className="bg-card rounded-2xl border border-white/5 overflow-hidden shadow-xl">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading...</div>
        ) : !data || data.transactions.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
            <Search className="w-12 h-12 mb-4 opacity-20" />
            <p>No transactions found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-secondary/50 border-b border-white/5 text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="p-4 font-medium">Type</th>
                  <th className="p-4 font-medium">Asset</th>
                  <th className="p-4 font-medium">Date</th>
                  <th className="p-4 font-medium text-right">Shares</th>
                  <th className="p-4 font-medium text-right">Price</th>
                  <th className="p-4 font-medium text-right">Total Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide
                        ${tx.type === 'buy' ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'}
                      `}>
                        {tx.type === 'buy' ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                        {tx.type}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-foreground">{tx.symbol}</div>
                      <div className="text-xs text-muted-foreground">{tx.name}</div>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {format(new Date(tx.createdAt), 'MMM d, yyyy HH:mm')}
                    </td>
                    <td className="p-4 text-right font-medium number-font text-foreground">
                      {tx.quantity}
                    </td>
                    <td className="p-4 text-right text-sm text-muted-foreground number-font">
                      {formatCurrency(tx.price)}
                    </td>
                    <td className={`p-4 text-right font-bold number-font ${tx.type === 'buy' ? 'text-foreground' : 'text-success'}`}>
                      {tx.type === 'buy' ? '-' : '+'}{formatCurrency(tx.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
