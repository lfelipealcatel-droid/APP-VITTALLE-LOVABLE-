import type { Session, User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { setDemoAuthorization } from "@/lib/store";
import { supabase } from "@/lib/supabase";

const RECOVERY_KEY = "vittalle_recovery";

// src/lib/supabase.ts grava RECOVERY_KEY assim que detecta "type=recovery" no hash da URL — antes
// mesmo deste provider existir — para não perder o evento PASSWORD_RECOVERY disparado durante a
// criação do próprio cliente Supabase. Lemos essa marca aqui para já nascer no estado certo.
function readRecoveryFlag(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(RECOVERY_KEY) === "1";
  } catch {
    return false;
  }
}

function writeRecoveryFlag(active: boolean) {
  if (typeof window === "undefined") return;
  try {
    if (active) window.sessionStorage.setItem(RECOVERY_KEY, "1");
    else window.sessionStorage.removeItem(RECOVERY_KEY);
  } catch {
    /* sessionStorage indisponível — segue sem persistir */
  }
}

function isAdminSession(session: Session | null) {
  return session?.user?.app_metadata?.role === "admin";
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  isPasswordRecovery: boolean;
  finishPasswordRecovery: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(readRecoveryFlag);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      // Sincronizado no mesmo instante que a sessão, nunca num efeito separado — evita uma sessão
      // ADMIN residual (ou um demoMode salvo no navegador) vazar para outra conta por uma renderização
      // de defasagem entre "sessão já trocou" e "autorização de Demo ainda não foi atualizada".
      setDemoAuthorization(isAdminSession(data.session));
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setDemoAuthorization(isAdminSession(nextSession));
      setLoading(false);

      // O flag de recuperação só é ligado por PASSWORD_RECOVERY e só é desligado por SIGNED_OUT
      // ou por finishPasswordRecovery() — eventos auxiliares do mesmo fluxo (ex.: TOKEN_REFRESHED)
      // não podem derrubá-lo, senão o formulário de redefinição perderia acesso no meio do processo.
      if (event === "PASSWORD_RECOVERY") {
        setIsPasswordRecovery(true);
        writeRecoveryFlag(true);
      } else if (event === "SIGNED_OUT") {
        setIsPasswordRecovery(false);
        writeRecoveryFlag(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    loading,
    isAdmin: isAdminSession(session),
    isPasswordRecovery,
    finishPasswordRecovery: () => {
      setIsPasswordRecovery(false);
      writeRecoveryFlag(false);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}
