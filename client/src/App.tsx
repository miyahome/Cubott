import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/app-layout";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { getStoredToken } from "@/lib/auth";

// Import pages
import Login from "@/pages/login";
import AdwithaLoginPage from "@/pages/adwitha-login";
import Dashboard from "@/pages/dashboard";
import ServiceRequests from "@/pages/service-requests";
import TechnicianDashboard from "@/pages/technician-dashboard";
import ManufacturerDashboard from "@/pages/manufacturer-dashboard";
import Technicians from "@/pages/technicians";
import Analytics from "@/pages/analytics";
import Approvals from "@/pages/approvals";
import Inventory from "@/pages/inventory";
import Customers from "@/pages/customers";
import CustomerRequest from "@/pages/customer-request";
import WhatsAppTest from "@/pages/whatsapp-test";
import Settings from "@/pages/settings";
import PartsUsage from "@/pages/parts-usage";
import WarehouseDashboard from "@/pages/warehouse-dashboard";

import JobCards from "@/pages/job-cards";
import EmployeeEvaluations from "@/pages/employee-evaluations";
import PartsAudit from "@/pages/parts-audit";
import PartsReplacementTracking from "@/pages/parts-replacement-tracking";

import TenantManagement from "@/pages/tenant-management";
import DealerUserManagement from "@/pages/dealer-user-management";
import DataManagement from "@/pages/data-management";
import CustomerVehicleUpload from "@/pages/customer-vehicle-upload";
import SystemDashboard from "@/pages/system-dashboard";
import AdwithaWebsite from "@/pages/adwita-website";
import ProductsPage from "@/pages/products";
import NotFound from "@/pages/not-found";

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  
  if (!isAuthenticated) {
    window.location.href = "/login";
    return null;
  }
  
  return <AppLayout>{children}</AppLayout>;
}

// Role-based Dashboard Component
function RoleDashboard() {
  const { user } = useAuth();
  
  if (user?.role === 'system_admin') {
    return <SystemDashboard />;
  }
  
  if (user?.role === 'technician') {
    return <TechnicianDashboard />;
  }
  
  if (user?.role === 'manufacturer') {
    return <ManufacturerDashboard />;
  }
  
  if (user?.role === 'manufacturer_warehouse') {
    return <WarehouseDashboard />;
  }
  
  return <Dashboard />;
}

// Router Component
function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/adwitha-login" component={AdwithaLoginPage} />
      <Route path="/customer-request" component={CustomerRequest} />
      <Route path="/whatsapp-test" component={WhatsAppTest} />
      <Route path="/adwita-website" component={AdwithaWebsite} />
      <Route path="/products" component={ProductsPage} />
      <Route path="/" component={() => <ProtectedRoute><RoleDashboard /></ProtectedRoute>} />
      <Route path="/dashboard" component={() => <ProtectedRoute><RoleDashboard /></ProtectedRoute>} />
      <Route path="/service-requests" component={() => <ProtectedRoute><ServiceRequests /></ProtectedRoute>} />
      <Route path="/technician-dashboard" component={() => <ProtectedRoute><TechnicianDashboard /></ProtectedRoute>} />
      <Route path="/manufacturer-dashboard" component={() => <ProtectedRoute><ManufacturerDashboard /></ProtectedRoute>} />
      <Route path="/technicians" component={() => <ProtectedRoute><Technicians /></ProtectedRoute>} />
      <Route path="/analytics" component={() => <ProtectedRoute><Analytics /></ProtectedRoute>} />
      <Route path="/approvals" component={() => <ProtectedRoute><Approvals /></ProtectedRoute>} />
      <Route path="/inventory" component={() => <ProtectedRoute><Inventory /></ProtectedRoute>} />
      <Route path="/customers" component={() => <ProtectedRoute><Customers /></ProtectedRoute>} />
      <Route path="/job-cards" component={() => <ProtectedRoute><JobCards /></ProtectedRoute>} />
      <Route path="/employee-evaluations" component={() => <ProtectedRoute><EmployeeEvaluations /></ProtectedRoute>} />
      <Route path="/parts-usage" component={() => <ProtectedRoute><PartsUsage /></ProtectedRoute>} />
      <Route path="/parts-audit" component={() => <ProtectedRoute><PartsAudit /></ProtectedRoute>} />
      <Route path="/parts-replacement-tracking" component={() => <ProtectedRoute><PartsReplacementTracking /></ProtectedRoute>} />

      <Route path="/tenant-management" component={() => <ProtectedRoute><TenantManagement /></ProtectedRoute>} />
      <Route path="/dealer-user-management" component={() => <ProtectedRoute><DealerUserManagement /></ProtectedRoute>} />
      <Route path="/data-management" component={() => <ProtectedRoute><DataManagement /></ProtectedRoute>} />
      <Route path="/customer-vehicle-upload" component={() => <ProtectedRoute><CustomerVehicleUpload /></ProtectedRoute>} />
      <Route path="/system-dashboard" component={() => <ProtectedRoute><SystemDashboard /></ProtectedRoute>} />
      <Route path="/warehouse-dashboard" component={() => <ProtectedRoute><WarehouseDashboard /></ProtectedRoute>} />
      <Route path="/settings" component={() => <ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route component={NotFound} />
    </Switch>
  );
}

// Main App Component
function App() {
  // Setup auth headers for API requests
  useEffect(() => {
    const token = getStoredToken();
    if (token) {
      // Update default query client headers
      queryClient.setDefaultOptions({
        queries: {
          ...queryClient.getDefaultOptions().queries,
          meta: {
            authHeaders: { Authorization: `Bearer ${token}` }
          }
        },
        mutations: {
          ...queryClient.getDefaultOptions().mutations,
          meta: {
            authHeaders: { Authorization: `Bearer ${token}` }
          }
        }
      });
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
