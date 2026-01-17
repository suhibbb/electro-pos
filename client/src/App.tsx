import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminDashboard from "./pages/admin/Dashboard";
import OwnerDashboard from "./pages/owner/Dashboard";
import MenuManagement from "./pages/owner/MenuManagement";
import StaffManagement from "./pages/owner/StaffManagement";
import BranchesManagement from "./pages/owner/BranchesManagement";
import OwnerSettings from "./pages/owner/Settings";
import OwnerReports from "./pages/owner/Reports";
import CashierPOS from "./pages/cashier/POS";
import KitchenKDS from "./pages/kitchen/KDS";
import HRDashboard from "./pages/hr/Dashboard";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/login"} component={Login} />
      <Route path={"/signup"} component={Signup} />
      
      {/* Super Admin */}
      <Route path={"/admin"} component={AdminDashboard} />
      
      {/* Owner Routes */}
      <Route path={"/owner"} component={OwnerDashboard} />
      <Route path={"/owner/menu"} component={MenuManagement} />
      <Route path={"/owner/staff"} component={StaffManagement} />
      <Route path={"/owner/branches"} component={BranchesManagement} />
      <Route path={"/owner/settings"} component={OwnerSettings} />
      <Route path={"/owner/reports"} component={OwnerReports} />
      
      {/* Staff Routes */}
      <Route path={"/pos"} component={CashierPOS} />
      <Route path={"/kitchen"} component={KitchenKDS} />
      <Route path={"/hr"} component={HRDashboard} />
      
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ThemeProvider defaultTheme="light">
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
