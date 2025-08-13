import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Cog } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import cubottLogo from "@assets/cubott_logo_1754673272871.png";

export function TenantLogin() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    tenantId: "",
  });

  const { data: tenants } = useQuery({
    queryKey: ["/api/tenants"],
  });

  const { login, isLoggingIn, loginError } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // For system admin, allow login without tenant selection
    if (formData.username === 'systemadmin') {
      login({ ...formData, tenantId: '' });
    } else {
      login(formData);
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardContent className="p-8">
          <div className="text-center mb-4">
            <img src={cubottLogo} alt="Cubott" className="w-64 h-20 mx-auto object-contain" />
            <p className="text-slate-600 mt-1">Agricultural Machinery Service Management</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {formData.username !== 'systemadmin' && (
              <div>
                <Label htmlFor="tenant">Select Dealer</Label>
                <Select value={formData.tenantId} onValueChange={(value) => setFormData(prev => ({ ...prev, tenantId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a dealer" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(tenants) && tenants.map((tenant: any) => (
                      <SelectItem key={tenant.id} value={tenant.id}>
                        {tenant.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {formData.username === 'systemadmin' && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  System Administrator - No tenant selection required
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
                placeholder="Enter your username"
                required
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                placeholder="••••••••"
                required
              />
            </div>

            {loginError && (
              <div className="text-red-600 text-sm text-center">
                {loginError.message}
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isLoggingIn || !formData.username || !formData.password || (formData.username !== 'systemadmin' && !formData.tenantId)}
            >
              {isLoggingIn ? "Signing In..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-200 text-center">
            <a href="#" className="text-primary text-sm hover:text-primary/80">
              Forgot password?
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
