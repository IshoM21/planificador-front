import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "./api";
import { authStore } from "../app/authStore";
import type { Me, LoginRequest, RegisterRequest } from "../shared/types/auth";

type AuthState = {
  user: Me | null;
  isLoading: boolean;
  isAuthed: boolean;
  login: (req: LoginRequest) => Promise<void>;
  register: (req: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthCtx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Me | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Bootstrap: intenta refresh con cookie y luego /me
  useEffect(() => {
    (async () => {
      try {
        const refreshed = await authApi.refresh();
        authStore.setAccessToken(refreshed.accessToken);
        const me = await authApi.me();
        setUser(me);
      } catch {
        authStore.clear();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const value = useMemo<AuthState>(() => {
    return {
      user,
      isLoading,
      isAuthed: !!user,
      login: async (req) => {
        const res = await authApi.login(req);
        authStore.setAccessToken(res.accessToken);
        setUser(res.me);
      },
      register: async (req) => {
        const res = await authApi.register(req);
        authStore.setAccessToken(res.accessToken);
        setUser(res.me);
      },
      logout: async () => {
        try {
          await authApi.logout();
        } finally {
          authStore.clear();
          setUser(null);
        }
      },
    };
  }, [user, isLoading]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
