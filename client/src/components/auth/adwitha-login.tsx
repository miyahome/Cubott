import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Cog } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import adwithaAgrosLogo from "@assets/Adwitha_agros_logo_1754674692451.png";

export function AdwithaLogin() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    tenantId: "",
  });

  const { data: tenants, isLoading: tenantsLoading, error: tenantsError } = useQuery({
    queryKey: ["/api/tenants"],
    retry: 3,
    retryDelay: 1000,
  });

  const { login, isLoggingIn, loginError } = useAuth();

  // Auto-select Adwitha Agros tenant when tenants are loaded
  useEffect(() => {
    if (tenants && Array.isArray(tenants) && tenants.length > 0) {
      const adwithaTenant = tenants.find((tenant: any) => 
        tenant.name.toLowerCase().includes('adwitha') || 
        tenant.name.toLowerCase().includes('adwita')
      );
      if (adwithaTenant) {
        setFormData(prev => ({ ...prev, tenantId: adwithaTenant.id }));
      } else {
        // If no Adwitha tenant found, select the first available tenant
        setFormData(prev => ({ ...prev, tenantId: tenants[0].id }));
      }
    }
  }, [tenants]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(formData);
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-600 rounded-xl flex items-center justify-center mx-auto mb-4 p-2">
              <img src={adwithaAgrosLogo} alt="Adwitha Agros" className="h-16 w-auto object-contain" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Adwitha Agros</h1>
            <p className="text-slate-600 mt-2">Service Management Portal</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tenantsLoading && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700 text-center">
                  Loading tenant information...
                </p>
              </div>
            )}
            
            {tenantsError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700 text-center">
                  Error loading tenants. Please contact support.
                </p>
              </div>
            )}
            
            {Array.isArray(tenants) && tenants.length === 0 && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-700 text-center">
                  No tenants configured. Please contact support.
                </p>
              </div>
            )}
            
            {Array.isArray(tenants) && tenants.length > 0 && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700 text-center">
                  Welcome to Adwitha Agros Service Portal
                </p>
              </div>
            )}

            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                value={formData.username}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                required
                placeholder="Enter your username"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                required
                placeholder="Enter your password"
              />
            </div>

            {loginError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">
                  {loginError.message || 'Login failed. Please check your credentials.'}
                </p>
              </div>
            )}

            {/* Show tenant selection if auto-selection fails */}
            {Array.isArray(tenants) && tenants.length > 1 && (
              <div>
                <Label htmlFor="tenant">Tenant</Label>
                <select
                  id="tenant"
                  value={formData.tenantId}
                  onChange={(e) => setFormData(prev => ({ ...prev, tenantId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="">Select Tenant</option>
                  {tenants.map((tenant: any) => (
                    <option key={tenant.id} value={tenant.id}>
                      {tenant.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full bg-green-600 hover:bg-green-700"
              disabled={isLoggingIn || tenantsLoading || !formData.tenantId}
            >
              {isLoggingIn ? 'Signing In...' : 'Sign In'}
            </Button>

            <div className="text-center text-sm text-slate-600 mt-4">
              <p>Contact support for account access</p>
              <p className="font-medium">8567892333 / 8567892444</p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}