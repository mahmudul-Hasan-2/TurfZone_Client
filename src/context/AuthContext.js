"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiFetch } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch("/auth/me");
      const currentUser = res?.user || res?.data || null;
      if (!currentUser || currentUser.isBlocked) {
        setUser(null);
        return null;
      }
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const res = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    const loggedInUser = res?.user || res?.data || null;
    if (!loggedInUser) {
      throw new Error(res?.message || "Invalid login response from server");
    }

    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (payload) => {
    const res = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    const createdUser = res?.user || res?.data || null;
    if (!createdUser) {
      throw new Error(
        res?.message || "Invalid registration response from server",
      );
    }

    setUser(createdUser);
    return createdUser;
  };

  const loginWithGoogle = async (credential) => {
    const res = await apiFetch("/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    });

    const loggedInUser = res?.user || res?.data || null;
    if (!loggedInUser) {
      throw new Error(res?.message || "Invalid Google login response");
    }

    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        loginWithGoogle,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
