import { NextResponse } from "next/server";
import { creditosTesteLigados, supabaseConfigurado } from "@/lib/env";
import { criarClienteAdmin, usuarioAtual } from "@/lib/supabase/server";

const QUANTIDADE_TESTE = 3;

export async function POST() {
  if (!supabaseConfigurado() || !creditosTesteLigados()) {
    return NextResponse.json({ erro: "Créditos de teste desligados." }, { status: 403 });
  }
  const user = await usuarioAtual();
  if (!user) return NextResponse.json({ erro: "Entre na sua conta." }, { status: 401 });

  const { data, error } = await criarClienteAdmin().rpc("dar_creditos_teste", {
    p_usuario: user.id,
    p_quantidade: QUANTIDADE_TESTE,
  });
  if (error) return NextResponse.json({ erro: "Não foi possível dar os créditos." }, { status: 500 });
  if (!data) {
    return NextResponse.json({ erro: "Os créditos de teste só são liberados quando o saldo chega a zero." }, { status: 409 });
  }
  return NextResponse.json({ ok: true });
}
