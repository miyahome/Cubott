import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Bell, 
  ChartLine, 
  Users, 
  Wrench, 
  Package, 
  HardHat, 
  BarChart3, 
  CheckCircle, 
  Settings, 
  LogOut,
  ShieldQuestion,
  Cog,
  FileText,
  Warehouse,
  ClipboardCheck,
  FileSpreadsheet,
  ClipboardList,
  Camera,
  Upload
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import adwithaLogo from "@assets/Adwitha_agros_logo_1754674692451.png";
import cubottLogo from "@assets/cubott_logo_1754673272871.png";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const { data: tenant } = useQuery<{
    id: string;
    name: string;
    logo?: string;
  }>({
    queryKey: ["/api/tenants", user?.tenantId],
    enabled: !!user?.tenantId && user?.role !== 'system_admin',
  });

  const { data: stats } = useQuery<{
    totalRequests: number;
    pendingRequests: number;
    inProgressRequests: number;
    completedRequests: number;
  }>({
    queryKey: ["/api/dashboard/stats"],
    enabled: !!user?.tenantId && user?.role !== 'system_admin',
  });

  const navigationItems = [
    { href: "/system-dashboard", icon: ChartLine, label: "System Overview", roles: ["system_admin"] },
    { href: "/tenant-management", icon: Settings, label: "Dealer Management", roles: ["system_admin"] },
    { href: "/dealer-user-management", icon: Users, label: "User Management", roles: ["system_admin"] },
    { href: "/data-management", icon: FileSpreadsheet, label: "Data Management", roles: ["admin"] },
    
    { href: "/dashboard", icon: ChartLine, label: "Dashboard", roles: ["admin", "operator", "supervisor"] },
    { href: "/manufacturer-dashboard", icon: ChartLine, label: "Dashboard", roles: ["manufacturer"] },
    { href: "/service-requests", icon: Wrench, label: "Service Requests", roles: ["admin", "operator", "supervisor"], badge: stats?.pendingRequests || 0 },
    { href: "/job-cards", icon: ClipboardList, label: "Job Cards", roles: ["admin", "supervisor"] },
    { href: "/parts-replacement-tracking", icon: Package, label: "Parts Tracking", roles: ["admin", "supervisor"] },

    { href: "/customers", icon: Users, label: "Customers", roles: ["admin", "operator"] },
    { href: "/inventory", icon: Package, label: "Inventory", roles: ["admin", "operator"] },
    { href: "/technicians", icon: HardHat, label: "Technicians", roles: ["admin", "supervisor"] },
    { href: "/employee-evaluations", icon: ClipboardCheck, label: "Employee Evaluations", roles: ["admin"] },
    { href: "/technician-dashboard", icon: Wrench, label: "My Assignments", roles: ["technician"] },
    { href: "/warehouse-dashboard", icon: Warehouse, label: "Warehouse", roles: ["manufacturer_warehouse"] },

    { href: "/analytics", icon: BarChart3, label: "Analytics", roles: ["admin"] },
    { href: "/approvals", icon: CheckCircle, label: "Approvals", roles: ["manufacturer"], badge: stats?.pendingRequests || 0 },
  ];

  const visibleNavItems = navigationItems.filter(item => 
    item.roles.includes(user?.role || "")
  );

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getTenantLogo = (tenantName: string): string | undefined => {
    // Map tenant names to their logos
    if (tenantName?.toLowerCase().includes('adwitha') || tenantName?.toLowerCase().includes('adwita')) {
      return adwithaLogo;
    }
    // Add more tenant-specific logos here as needed
    return undefined;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 overflow-hidden">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center min-w-0 mr-4">
            {user?.role === 'system_admin' ? (
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <img src={cubottLogo} alt="Cubott" className="w-8 h-8 rounded object-contain" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Cubott SaaS</h1>
                  <p className="text-sm text-slate-600">System Administration</p>
                </div>
              </div>
            ) : (
              <>
                {getTenantLogo(tenant?.name || '') ? (
                  <div className="w-80 flex-shrink-0">
                    <img 
                      src={getTenantLogo(tenant?.name || '')} 
                      alt={`${tenant?.name} Logo`} 
                      className="w-full h-auto max-h-16 object-contain object-left" 
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {tenant?.name?.charAt(0) || 'A'}
                      </span>
                    </div>
                    <div>
                      <h1 className="text-xl font-bold text-slate-900">
                        {tenant?.name || "Cubott"}
                      </h1>
                      <p className="text-sm text-slate-600">Service Management Portal</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-5 w-5" />
              {(stats?.pendingRequests || 0) > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {stats?.pendingRequests}
                </span>
              )}
            </Button>

            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900">{user?.fullName}</p>
                <p className="text-xs text-slate-600 capitalize">{user?.role}</p>
              </div>
              <Avatar>
                <AvatarFallback className="bg-primary text-white">
                  {user?.fullName ? getInitials(user.fullName) : 'U'}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <nav className="w-64 bg-white border-r border-slate-200 min-h-screen">
          <div className="p-4">
            {/* Role Badge */}
            <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 mb-6">
              <div className="flex items-center space-x-2">
                <ShieldQuestion className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary capitalize">
                  {user?.role?.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Navigation Items */}
            <ul className="space-y-2">
              {visibleNavItems.map((item) => {
                const isActive = location === item.href;
                return (
                  <li key={item.href}>
                    <Link href={item.href}>
                      <div className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors cursor-pointer ${
                        isActive 
                          ? 'text-primary bg-primary/10' 
                          : 'text-slate-700 hover:bg-slate-50 hover:text-primary'
                      }`}>
                        <item.icon className="h-5 w-5" />
                        <span>{item.label}</span>
                        {item.badge && (
                          <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Settings Section */}
            <div className="mt-8 pt-8 border-t border-slate-200">
              <ul className="space-y-2">
                <li>
                  <Link href="/settings">
                    <div className="flex items-center space-x-3 px-4 py-3 text-slate-700 hover:bg-slate-50 hover:text-primary rounded-lg transition-colors cursor-pointer">
                      <Settings className="h-5 w-5" />
                      <span>Settings</span>
                    </div>
                  </Link>
                </li>
                <li>
                  <button 
                    onClick={logout}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-slate-700 hover:bg-slate-50 hover:text-red-600 rounded-lg transition-colors"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>Logout</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
