"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import apiClient from "@/lib/api";

const AuthContext = createContext();

const readStoredUser = () => {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedToken = window.localStorage.getItem("token");
    const storedUser = readStoredUser();
    if (storedToken) {
      setToken(storedToken);
    }
    if (storedUser) {
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const persistSession = useCallback((nextUser, nextToken) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("token", nextToken);
      window.localStorage.setItem("user", JSON.stringify(nextUser));
    }
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const { data } = await apiClient.post("/auth/login", { email, password });
      const authToken = data?.token;
      const authUser = data?.user;
      if (!authToken) {
        throw new Error(
          "El backend no retornó el token. Revisa las credenciales."
        );
      }
      persistSession(authUser, authToken);
      return data;
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ email, password }) => {
      await apiClient.post("/auth/register", { email, password });
      await login({ email, password });
    },
    [login]
  );

  const logout = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("token");
      window.localStorage.removeItem("user");
    }
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
    }),
    [user, token, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
};

