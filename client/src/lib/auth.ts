import { apiRequest } from "./queryClient";

export interface LoginCredentials {
  username: string;
  password: string;
  tenantId: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    username: string;
    fullName: string;
    role: string;
    tenantId: string;
  };
}

export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  const response = await apiRequest("POST", "/api/auth/login", credentials);
  const data = await response.json();
  
  // Store token in localStorage
  localStorage.setItem("authToken", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
  
  return data;
};

export const logout = () => {
  localStorage.removeItem("authToken");
  localStorage.removeItem("user");
  window.location.href = "/login";
};

export const getStoredUser = () => {
  const userStr = localStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
};

export const getStoredToken = () => {
  return localStorage.getItem("authToken");
};

export const isAuthenticated = () => {
  return !!getStoredToken();
};

// Setup axios defaults for authentication
export const setupAuthHeaders = () => {
  const token = getStoredToken();
  if (token) {
    // This will be handled by the queryClient automatically
    return { Authorization: `Bearer ${token}` };
  }
  return {};
};
