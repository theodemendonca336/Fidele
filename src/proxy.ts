import { NextResponse, type NextRequest } from "next/server";
import { atualizarSessao } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const url = request.nextUrl;

  // Se o Supabase não aceitar o endereço de retorno do link de e-mail, ele
  // manda a pessoa para o "Site URL" (a página inicial) com ?code=... na
  // ponta. Em vez de ficar parado, encaminhamos para o lugar que sabe
  // transformar esse código em login.
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  if (url.pathname !== "/auth/callback" && (code || tokenHash)) {
    const destino = url.clone();
    destino.pathname = "/auth/callback";
    return NextResponse.redirect(destino);
  }

  return atualizarSessao(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
