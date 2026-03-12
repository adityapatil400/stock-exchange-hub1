import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useAdminGetStats, useAdminGetUsers } from "@workspace/api-client-react";
import { getAuthOptions, formatCurrency, formatNumber } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Activity, BarChart, Settings } from "lucide-react";
import { format } from "date-fns";

export default function AdminDashboard() {
  const { isAdmin, user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // If auth is loaded and not admin, redirect
    if (user && !isAdmin) {
      setLocation("/dashboard");
    }
  }, [isAdmin, user, setLocation]);

  const authOpts = getAuthOptions();
  const { data: stats } = useAdminGetStats({ ...authOpts, query: { enabled: isAdmin } });
  const { data: users } = useAdminGetUsers({ ...authOpts, query: { enabled: isAdmin } });

  if (!isAdmin) return null;

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground text-primary">System Administration</h1>
        <p className="text-muted-foreground mt-1">Platform overview and management.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-card border-white/5 relative overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" /> Total Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display number-font text-foreground">
              {stats?.totalUsers || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{stats?.activeUsers || 0} active</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/5 relative overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-400" /> Total Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display number-font text-foreground">
              {formatNumber(stats?.totalTransactions || 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Volume: {formatCurrency(stats?.totalVolume || 0)}</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/5 relative overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BarChart className="w-4 h-4 text-green-400" /> Listed Stocks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display number-font text-foreground">
              {stats?.totalStocks || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Market Cap: {formatNumber(stats?.totalMarketCap || 0)}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-white/5">
        <CardHeader>
          <CardTitle>User Directory</CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-secondary/50 border-b border-white/5 text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="p-4 font-medium">ID</th>
                  <th className="p-4 font-medium">Name</th>
                  <th className="p-4 font-medium">Email</th>
                  <th className="p-4 font-medium">Role</th>
                  <th className="p-4 font-medium text-right">Balance</th>
                  <th className="p-4 font-medium">Joined</th>
                  <th className="p-4 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users?.map(u => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 text-sm text-muted-foreground">#{u.id}</td>
                    <td className="p-4 font-medium text-foreground">{u.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{u.email}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 text-xs rounded-md ${u.role === 'admin' ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-right font-medium number-font text-foreground">{formatCurrency(u.balance)}</td>
                    <td className="p-4 text-sm text-muted-foreground">{format(new Date(u.createdAt), 'MMM d, yyyy')}</td>
                    <td className="p-4 text-center">
                       <span className={`px-2 py-1 text-xs rounded-full ${u.isActive ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
