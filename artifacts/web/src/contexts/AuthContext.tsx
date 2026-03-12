import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useLocation } from "wouter";
import { useGetMe, User, UserRole, LoginRequest, RegisterRequest, login as apiLogin, register as apiRegister } from "@workspace/api-client-react";
import { getAuthOptions } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("stockez_token"));
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: user, isLoading, refetch, error } = useGetMe({
    ...getAuthOptions(),
    query: {
      enabled: !!token,
      retry: false,
    }
  });

  // Handle token expiration/invalid token
  useEffect(() => {
    if (error) {
      logout();
    }
  }, [error]);

  const login = async (data: LoginRequest) => {
    try {
      const response = await apiLogin(data);
      localStorage.setItem("stockez_token", response.token);
      setToken(response.token);
      await refetch();
      setLocation("/dashboard");
      toast({ title: "Welcome back!", description: "Successfully logged in." });
    } catch (err: any) {
      toast({ 
        variant: "destructive", 
        title: "Login Failed", 
        description: err.message || "Invalid credentials" 
      });
      throw err;
    }
  };

  const register = async (data: RegisterRequest) => {
    try {
      const response = await apiRegister(data);
      localStorage.setItem("stockez_token", response.token);
      setToken(response.token);
      await refetch();
      setLocation("/dashboard");
      toast({ title: "Account created!", description: "Welcome to StockEZ." });
    } catch (err: any) {
      toast({ 
        variant: "destructive", 
        title: "Registration Failed", 
        description: err.message || "Could not create account" 
      });
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem("stockez_token");
    setToken(null);
    setLocation("/login");
  };

  const value = {
    user: user || null,
    token,
    isLoading: !!token && isLoading,
    login,
    register,
    logout,
    isAdmin: user?.role === UserRole.admin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
