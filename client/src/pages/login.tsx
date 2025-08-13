import { useEffect } from "react";
import { useLocation } from "wouter";
import { TenantLogin } from "@/components/auth/tenant-login";
import { useAuth } from "@/hooks/use-auth";

export default function Login() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  if (isAuthenticated) {
    return null;
  }

  return <TenantLogin />;
}
