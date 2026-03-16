import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import DashboardPage from "@/pages/DashboardPage";
import TransactionPage from "@/pages/TransactionPage";
import MinePage from "@/pages/MinePage";
import RechargePage from "@/pages/RechargePage";
import ActivityPage from "@/pages/ActivityPage";
import ModifyPage from "@/pages/ModifyPage";
import InstructionsPage from "@/pages/InstructionsPage";
import HistoricalStatisticsPage from "@/pages/HistoricalStatisticsPage";
import BillPage from "@/pages/BillPage";
import BankUpPage from "@/pages/BankUpPage";
import PromotionPage from "@/pages/PromotionPage";
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminPanel from "@/pages/admin/AdminPanel";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/signup" component={SignupPage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/transaction" component={TransactionPage} />
      <Route path="/mine" component={MinePage} />
      <Route path="/recharge" component={RechargePage} />
      <Route path="/activity" component={ActivityPage} />
      <Route path="/modify" component={ModifyPage} />
      <Route path="/instructions" component={InstructionsPage} />
      <Route path="/historical-statistics" component={HistoricalStatisticsPage} />
      <Route path="/bill" component={BillPage} />
      <Route path="/bank-up" component={BankUpPage} />
      <Route path="/promotion" component={PromotionPage} />
      <Route path="/admin" component={AdminLogin} />
      <Route path="/admin/dashboard" component={AdminPanel} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
