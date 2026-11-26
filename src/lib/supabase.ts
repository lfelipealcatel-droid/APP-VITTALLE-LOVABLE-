import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    "Configuração do Supabase ausente: defina VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.",
  );
}

// createClient() já processa o hash da URL (#access_token=...&type=recovery) e pode disparar o
// evento PASSWORD_RECOVERY durante a própria criação do cliente — antes do AuthProvider
// (src/lib/auth.tsx) existir para registrar o onAuthStateChange. Sem isto, esse evento se perde e a
// tela de redefinição de senha nunca sabe que está num fluxo de recuperação. Marcamos aqui, o mais
// perto possível da origem, para o AuthProvider poder ler esta marca já na sua inicialização.
if (typeof window !== "undefined" && window.location.hash.includes("type=recovery")) {
  try {
    window.sessionStorage.setItem("vittalle_recovery", "1");
  } catch {
    /* sessionStorage indisponível (ex.: modo privado) — segue sem a marca */
  }
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey);
