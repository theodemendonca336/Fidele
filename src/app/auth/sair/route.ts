import { NextResponse, type NextRequest } from "next/server";
import { origemPublica } from "@/lib/origem";
import { supabaseConfigurado } from "@/lib/env";
import { criarClienteServidor } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (supabaseConfigurado()) {
    const supabase = await criarClienteServidor();
    await supabase.auth.signOut();
  }
  return NextResponse.redirect(new URL("/", origemPublica(request)), { status: 303 });
}
