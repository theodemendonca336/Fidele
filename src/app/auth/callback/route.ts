import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { origemPublica } from "@/lib/origem";
import { criarClienteServidor } from "@/lib/supabase/server";

// Volta do Google ou do link do e-mail: troca o código por uma sessão.
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const voltarParam = url.searchParams.get("voltar") ?? "/painel";
  const voltar = voltarParam.startsWith("/") && !voltarParam.startsWith("//") ? voltarParam : "/painel";
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  const supabase = await criarClienteServidor();
  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  }

  return NextResponse.redirect(new URL(ok ? voltar : "/entrar?erro=1", origemPublica(request)));
}
