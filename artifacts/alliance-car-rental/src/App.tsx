import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { AuthProvider } from "@/providers/AuthProvider";
import { SocketProvider } from "@/providers/SocketProvider";
import { CustomerAuthProvider } from "@/providers/CustomerAuthProvider";
import { useAuthStore } from "@/stores/auth.store";
import { useUIStore } from "@/stores/ui.store";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { PortalNavbar } from "@/components/portal/PortalNavbar";
import { Footer } from "@/components/portal/Footer";
import { cn } from "@/lib/utils";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";

import LoginPage from "@/pages/auth/LoginPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import FleetPage from "@/pages/fleet/FleetPage";
import FleetDetailPage from "@/pages/fleet/FleetDetailPage";
import BookingsPage from "@/pages/bookings/BookingsPage";
import BookingDetailPage from "@/pages/bookings/BookingDetailPage";
import CalendarPage from "@/pages/calendar/CalendarPage";
import CustomersPage from "@/pages/customers/CustomersPage";
import CustomerDetailPage from "@/pages/customers/CustomerDetailPage";
import BillingPage from "@/pages/billing/BillingPage";
import ExpensesPage from "@/pages/expenses/ExpensesPage";
import MaintenancePage from "@/pages/maintenance/MaintenancePage";
import ReportsPage from "@/pages/reports/ReportsPage";
import ProfitPage from "@/pages/profit/ProfitPage";
import SettingsPage from "@/pages/settings/SettingsPage";

import StorefrontHome from "@/pages/portal/StorefrontHome";
import CarsPage from "@/pages/portal/CarsPage";
import CarDetailPage from "@/pages/portal/CarDetailPage";
import AccountPage from "@/pages/portal/account/AccountPage";
import AccountBookingsPage from "@/pages/portal/account/BookingsPage";
import AccountBookingDetailPage from "@/pages/portal/account/BookingDetailPage";
import AccountPaymentsPage from "@/pages/portal/account/PaymentsPage";
import AccountDocumentsPage from "@/pages/portal/account/DocumentsPage";
import AccountProfilePage from "@/pages/portal/account/ProfilePage";
import AccountLoginPage from "@/pages/portal/account/LoginPage";
import AccountRegisterPage from "@/pages/portal/account/RegisterPage";
import AccountForgotPage from "@/pages/portal/account/ForgotPage";
import AccountResetPage from "@/pages/portal/account/ResetPage";
import AccountVerifyEmailPage from "@/pages/portal/account/VerifyEmailPage";

function DashboardGuard({ children }: { children: React.ReactNode }) {
  const { user, hasHydrated } = useAuthStore();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (hasHydrated && !user) navigate("/login");
  }, [hasHydrated, user, navigate]);

  if (!hasHydrated) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-muted border-t-red-600" />
      </div>
    );
  }
  if (!user) return null;
  return <>{children}</>;
}

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { sidebarOpen } = useUIStore();
  return (
    <DashboardGuard>
      <div className="flex h-screen bg-background overflow-hidden">
        <Sidebar />
        <div
          className={cn(
            "flex-1 flex flex-col min-w-0 transition-all duration-300",
            sidebarOpen ? "ml-[260px]" : "ml-[68px]"
          )}
        >
          <Topbar />
          <main className="flex-1 overflow-auto p-6">{children}</main>
        </div>
      </div>
    </DashboardGuard>
  );
}

function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <CustomerAuthProvider>
      <SocketProvider>
        <div className="min-h-screen flex flex-col bg-white text-slate-900">
          <PortalNavbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </SocketProvider>
    </CustomerAuthProvider>
  );
}

function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      {children}
    </div>
  );
}

function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalLayout>
      {children}
    </PortalLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login">
        <AuthLayout><LoginPage /></AuthLayout>
      </Route>

      <Route path="/dashboard">
        <DashboardLayout><DashboardPage /></DashboardLayout>
      </Route>
      <Route path="/fleet/:id">
        {(params) => <DashboardLayout><FleetDetailPage id={params.id} /></DashboardLayout>}
      </Route>
      <Route path="/fleet">
        <DashboardLayout><FleetPage /></DashboardLayout>
      </Route>
      <Route path="/bookings/:id">
        {(params) => <DashboardLayout><BookingDetailPage id={params.id} /></DashboardLayout>}
      </Route>
      <Route path="/bookings">
        <DashboardLayout><BookingsPage /></DashboardLayout>
      </Route>
      <Route path="/calendar">
        <DashboardLayout><CalendarPage /></DashboardLayout>
      </Route>
      <Route path="/customers/:id">
        {(params) => <DashboardLayout><CustomerDetailPage id={params.id} /></DashboardLayout>}
      </Route>
      <Route path="/customers">
        <DashboardLayout><CustomersPage /></DashboardLayout>
      </Route>
      <Route path="/billing">
        <DashboardLayout><BillingPage /></DashboardLayout>
      </Route>
      <Route path="/expenses">
        <DashboardLayout><ExpensesPage /></DashboardLayout>
      </Route>
      <Route path="/maintenance">
        <DashboardLayout><MaintenancePage /></DashboardLayout>
      </Route>
      <Route path="/reports">
        <DashboardLayout><ReportsPage /></DashboardLayout>
      </Route>
      <Route path="/profit">
        <DashboardLayout><ProfitPage /></DashboardLayout>
      </Route>
      <Route path="/settings">
        <DashboardLayout><SettingsPage /></DashboardLayout>
      </Route>

      <Route path="/account/login">
        <PortalLayout><AccountLoginPage /></PortalLayout>
      </Route>
      <Route path="/account/register">
        <PortalLayout><AccountRegisterPage /></PortalLayout>
      </Route>
      <Route path="/account/forgot">
        <PortalLayout><AccountForgotPage /></PortalLayout>
      </Route>
      <Route path="/account/reset">
        <PortalLayout><AccountResetPage /></PortalLayout>
      </Route>
      <Route path="/account/verify-email">
        <PortalLayout><AccountVerifyEmailPage /></PortalLayout>
      </Route>
      <Route path="/account/bookings/:id">
        {(params) => <AccountLayout><AccountBookingDetailPage id={params.id} /></AccountLayout>}
      </Route>
      <Route path="/account/bookings">
        <AccountLayout><AccountBookingsPage /></AccountLayout>
      </Route>
      <Route path="/account/payments">
        <AccountLayout><AccountPaymentsPage /></AccountLayout>
      </Route>
      <Route path="/account/documents">
        <AccountLayout><AccountDocumentsPage /></AccountLayout>
      </Route>
      <Route path="/account/profile">
        <AccountLayout><AccountProfilePage /></AccountLayout>
      </Route>
      <Route path="/account">
        <AccountLayout><AccountPage /></AccountLayout>
      </Route>

      <Route path="/cars/:id">
        {(params) => <PortalLayout><CarDetailPage id={params.id} /></PortalLayout>}
      </Route>
      <Route path="/cars">
        <PortalLayout><CarsPage /></PortalLayout>
      </Route>

      <Route path="/">
        <PortalLayout><StorefrontHome /></PortalLayout>
      </Route>

      <Route>
        <Redirect to="/" />
      </Route>
    </Switch>
  );
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <AuthProvider>
        <SocketProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
            <Toaster richColors position="top-right" />
          </WouterRouter>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
