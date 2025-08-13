import { useEffect } from "react";
import { useLocation } from "wouter";
import { AdwithaLogin } from "@/components/auth/adwitha-login";
import { useAuth } from "@/hooks/use-auth";

export default function AdwithaLoginPage() {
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

  return <AdwithaLogin />;
}