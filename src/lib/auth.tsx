import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, session } from "@/api/client";
import type { AuthResponse, RegisterRequest, User } from "@/types";

interface AuthValue {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (body: RegisterRequest) => Promise<User>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthValue | null>(null);

export function useAuth() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useAuth outside AuthProvider");
  return value;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    session.onUnauthorized(() => setUser(null));
    (async () => {
      if (await session.load()) {
        try {
          setUser((await api<{ user: User }>("/auth/me")).user);
        } catch {
          await session.set(null);
        }
      }
      setReady(true);
    })();
  }, []);

  const signedIn = async (res: AuthResponse) => {
    await session.set(res.token);
    qc.clear();
    setUser(res.user);
    return res.user;
  };

  return (
    <Ctx.Provider
      value={{
        user,
        ready,
        login: async (email, password) => signedIn(await api<AuthResponse>("/auth/login", { method: "POST", body: { email, password } })),
        register: async (body) => signedIn(await api<AuthResponse>("/auth/register", { method: "POST", body })),
        logout: async () => {
          await session.set(null);
          qc.clear();
          setUser(null);
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
