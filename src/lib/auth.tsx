import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, session } from "@/api/client";
import { getLang } from "@/i18n";
import type { AuthResponse, RegisterRequest, User } from "@/types";

interface AuthValue {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  /** The new user, or null when a code was emailed and must be confirmed first. */
  register: (body: RegisterRequest) => Promise<User | null>;
  /** Confirms the emailed code and logs in. */
  verify: (email: string, code: string) => Promise<User>;
  resendCode: (email: string) => Promise<void>;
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
        login: async (email, password) =>
          signedIn(await api<AuthResponse>("/auth/login", { method: "POST", body: { email, password, language: getLang() } })),
        register: async (body) => {
          const res = await api<AuthResponse>("/auth/register", { method: "POST", body: { ...body, language: getLang() } });
          return res.verificationRequired || !res.token ? null : signedIn(res);
        },
        verify: async (email, code) => signedIn(await api<AuthResponse>("/auth/verify", { method: "POST", body: { email, code } })),
        resendCode: async (email) => {
          await api("/auth/resend-code", { method: "POST", body: { email, language: getLang() } });
        },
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
