import Link from "next/link";
import { creditosTesteLigados } from "@/lib/env";
import { buscarMarca } from "@/lib/marcas";
import { criarClienteServidor, exigirUsuario } from "@/lib/supabase/server";
import { dataBR, uiDoVeredito } from "@/lib/veredito-ui";
import { BotaoCreditosTeste } from "./BotaoCreditosTeste";

export default async function Painel() {
  const user = await exigirUsuario("/painel");
  const supabase = await criarClienteServidor();
  const [{ data: perfil }, { data: analises }] = await Promise.all([
    supabase.from("perfis").select("creditos").eq("id", user.id).maybeSingle(),
    supabase
      .from("analises")
      .select("id, marca, tipo_peca, veredito, status, criado_em, credito_devolvido")
      .order("criado_em", { ascending: false })
      .limit(50),
  ]);
  const creditos = perfil?.creditos ?? 0;

  return (
    <section className="secao">
      <div className="wrap pilha-g">
        <div className="pilha">
          <h1 className="titulo">Seu painel</h1>
          <p className="mudo">{user.email}</p>
        </div>

        <div className="cartao pilha">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16, flexWrap: "wrap" }}>
            <div>
              <div className="mudo">Saldo</div>
              <div style={{ fontSize: 32, fontWeight: 300 }}>
                {creditos} {creditos === 1 ? "crédito" : "créditos"}
              </div>
            </div>
            <div className="linha-botoes">
              <Link href="/analisar" className="btn">Nova análise</Link>
              {creditosTesteLigados() && creditos === 0 ? <BotaoCreditosTeste /> : null}
            </div>
          </div>
          <p className="mudo">Fase de teste: os créditos são grátis e ainda não há pagamento. Cada análise usa 1 crédito; Inconclusivo devolve o crédito.</p>
        </div>

        <div className="pilha">
          <h2 className="titulo" style={{ fontSize: 18 }}>Suas análises</h2>
          {analises && analises.length > 0 ? (
            <div className="lista">
              {analises.map((a) => {
                const ui = uiDoVeredito(a.veredito);
                const marca = buscarMarca(a.marca);
                return (
                  <Link key={a.id} href={`/resultado/${a.id}`} style={{ display: "flex", justifyContent: "space-between", gap: 16, textDecoration: "none", alignItems: "center" }}>
                    <div>
                      <div>{a.tipo_peca} {marca?.nome ?? a.marca}</div>
                      <div className="mudo">{dataBR(a.criado_em)}{a.credito_devolvido ? " · crédito devolvido" : ""}</div>
                    </div>
                    <span className={ui.texto} style={{ fontFamily: "var(--fonte-marca)", letterSpacing: ".08em", fontSize: 13 }}>
                      {a.status === "processando" ? "ANALISANDO" : ui.rotulo}
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="mudo">Nenhuma análise ainda.</p>
          )}
        </div>
      </div>
    </section>
  );
}
