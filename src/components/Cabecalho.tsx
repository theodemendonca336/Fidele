import Link from "next/link";
import { criarClienteServidor, usuarioAtual } from "@/lib/supabase/server";
import { Logo, Monograma } from "./Logo";

export async function Cabecalho() {
  const user = await usuarioAtual();
  let creditos: number | null = null;
  if (user) {
    const supabase = await criarClienteServidor();
    const { data } = await supabase.from("perfis").select("creditos").eq("id", user.id).maybeSingle();
    creditos = data?.creditos ?? 0;
  }

  return (
    <header className="topo">
      <div className="wrap">
        <Link href="/" className="marca" aria-label="Fidèle, página inicial">
          <Monograma tamanho={26} />
          <Logo />
        </Link>
        <nav>
          {user ? (
            <>
              <span className="saldo">
                {creditos} {creditos === 1 ? "crédito" : "créditos"}
              </span>
              <Link href="/painel">Painel</Link>
              <form action="/auth/sair" method="post">
                <button type="submit" style={{ background: "none", border: 0, color: "inherit", cursor: "pointer", padding: 0 }}>
                  Sair
                </button>
              </form>
            </>
          ) : (
            <Link href="/entrar">Entrar</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
