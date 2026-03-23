import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  getStoredAuth,
  saveAuth,
  clearAuth,
  apiLogin,
  saveServerUrl,
  getServerUrl,
} from "@/lib/api";
import type { AuthData } from "@/types";

interface AuthContextType {
  auth: AuthData | null;
  isLoading: boolean;
  login: (serverUrl: string, username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getStoredAuth()
      .then((stored) => setAuth(stored))
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (serverUrl: string, username: string, password: string) => {
    const data = await apiLogin(serverUrl, username, password);
    await saveServerUrl(serverUrl);
    await saveAuth(data);
    setAuth(data);
  };

  const logout = async () => {
    await clearAuth();
    setAuth(null);
  };

  return (
    <AuthContext.Provider value={{ auth, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
