import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import {
  SUPABASE_PUBLIC_KEY,
  SUPABASE_URL,
  supabaseConfigurado,
  supabaseSecretKey,
} from "@/lib/env";

/** Cliente com a sessão de quem está usando o site (respeita as regras de acesso). */
export async function criarClienteServidor() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Chamado de um Server Component: o proxy já renova a sessão.
        }
      },
    },
  });
}

/**
 * Cliente administrador, só no servidor. Usado para gastar e devolver
 * créditos e gravar o resultado da IA, coisas que o cliente não pode forjar.
 */
export function criarClienteAdmin() {
  const chave = supabaseSecretKey();
  if (!chave) {
    throw new Error("Falta a variável SUPABASE_SECRET_KEY no servidor.");
  }
  return createClient(SUPABASE_URL, chave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Devolve o usuário logado ou null. */
export async function usuarioAtual() {
  // Sempre dinâmico: a página depende de quem está logado.
  await connection();
  if (!supabaseConfigurado()) return null;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

/** Para páginas que exigem login: manda para /entrar se não houver sessão. */
export async function exigirUsuario(voltarPara: string) {
  const user = await usuarioAtual();
  if (!user) redirect(`/entrar?voltar=${encodeURIComponent(voltarPara)}`);
  return user;
}
