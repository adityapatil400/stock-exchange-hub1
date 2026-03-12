import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

// Pages
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Stocks from "@/pages/stocks";
import StockDetail from "@/pages/stock-detail";
import PortfolioPage from "@/pages/portfolio";
import Transactions from "@/pages/transactions";
import Watchlist from "@/pages/watchlist";
import AdminDashboard from "@/pages/admin";

const queryClient = new QueryClient();

// Protected route wrapper
const ProtectedRoute = ({ component: Component, adminOnly = false }: { component: React.ComponentType<any>, adminOnly?: boolean }) => {
  const { user, isLoading, isAdmin } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Redirect to="/login" />;
  }
  
  if (adminOnly && !isAdmin) {
    return <Redirect to="/dashboard" />;
  }

  return <Component />;
};

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Protected Routes */}
      <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
      <Route path="/stocks"><ProtectedRoute component={Stocks} /></Route>
      <Route path="/stocks/:symbol"><ProtectedRoute component={StockDetail} /></Route>
      <Route path="/portfolio"><ProtectedRoute component={PortfolioPage} /></Route>
      <Route path="/transactions"><ProtectedRoute component={Transactions} /></Route>
      <Route path="/watchlist"><ProtectedRoute component={Watchlist} /></Route>
      
      {/* Admin Route */}
      <Route path="/admin"><ProtectedRoute component={AdminDashboard} adminOnly={true} /></Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
