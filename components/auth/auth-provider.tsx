"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { insforge } from "@/lib/insforge/client";

type User = {
  id: string;
  email: string;
  name?: string;
  avatar_url?: string;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function hydrateAuth() {
    const { data } = await insforge.auth.getCurrentUser();
    if (data?.user) {
      const profile = (data.user.profile ?? {}) as { name?: string; avatar_url?: string };
      setUser({
        id: data.user.id,
        email: data.user.email ?? "",
        name: profile.name,
        avatar_url: profile.avatar_url,
      });
    } else {
      setUser(null);
    }
    setLoading(false);
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      await hydrateAuth();
      if (cancelled) return;
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refresh: hydrateAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
