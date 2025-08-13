import { useQuery, useMutation } from "@tanstack/react-query";
import { login as loginApi, logout as logoutApi, getStoredUser, isAuthenticated } from "@/lib/auth";
import type { LoginCredentials } from "@/lib/auth";

export function useAuth() {
  const { data: user, refetch } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: () => getStoredUser(),
    enabled: isAuthenticated(),
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: loginApi,
    onSuccess: () => {
      refetch();
      window.location.href = "/dashboard";
    },
  });

  const logout = () => {
    logoutApi();
  };

  return {
    user,
    isAuthenticated: isAuthenticated(),
    login: loginMutation.mutate,
    logout,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
  };
}
