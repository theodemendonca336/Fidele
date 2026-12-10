// Lê as variáveis de ambiente num lugar só, aceitando os nomes antigos
// (anon / service_role) e os novos (publishable / secret) do Supabase.

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

export function supabaseConfigurado(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLIC_KEY);
}

export function supabaseSecretKey(): string {
  return (
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    ""
  );
}

export const LOGIN_GOOGLE_LIGADO =
  process.env.NEXT_PUBLIC_LOGIN_GOOGLE === "ligado";

// O e-mail grátis do Supabase só entrega para a equipe do projeto. Com o
// Google ligado, o login por e-mail some, a não ser que seja pedido aqui
// (ex.: depois de ligar um e-mail próprio).
export const LOGIN_EMAIL_LIGADO =
  !LOGIN_GOOGLE_LIGADO || process.env.NEXT_PUBLIC_LOGIN_EMAIL === "ligado";

export function iaConfigurada(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export function creditosTesteLigados(): boolean {
  return process.env.FIDELE_CREDITOS_TESTE !== "desligado";
}
