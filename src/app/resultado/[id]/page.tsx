import Link from "next/link";
import { notFound } from "next/navigation";
import type { RespostaIA } from "@/lib/ia/tipos";
import { buscarMarca } from "@/lib/marcas";
import { criarClienteServidor, exigirUsuario } from "@/lib/supabase/server";
import { dataBR, uiDoVeredito } from "@/lib/veredito-ui";

const RESULTADO_TEXTO = { confere: "Confere", diverge: "Diverge", nao_visivel: "Não deu para ver" } as const;

export default async function Resultado({ params }: PageProps<"/resultado/[id]">) {
  const { id } = await params;
  await exigirUsuario(`/resultado/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await criarClienteServidor();
  const { data: a } = await supabase.from("analises").select("*").eq("id", id).maybeSingle();
  if (!a) notFound();

  const marca = buscarMarca(a.marca);
  const resposta = a.resposta as RespostaIA | null;
  const ui = uiDoVeredito(a.veredito);
  const nomeFoto = (fotoId: string) => marca?.fotos.find((f) => f.id === fotoId)?.nome ?? fotoId;

  const fotosSalvas = (a.fotos ?? []) as { id: string; caminho: string }[];
  const { data: links } = fotosSalvas.length
    ? await supabase.storage.from("fotos").createSignedUrls(fotosSalvas.map((f) => f.caminho), 60 * 60)
    : { data: [] };

  // Texto principal. Quando o site rebaixa um "Original" da IA, o resumo
  // dela não serve: mostramos uma explicação própria.
  let resumo = resposta?.resumo_para_cliente ?? "";
  if (a.veredito === "INCONCLUSIVO" && (a.motivo_trava || !resposta)) {
    resumo =
      "Não conseguimos ter certeza sobre esta peça com as fotos enviadas. Seu crédito foi devolvido. Tente de novo com fotos mais nítidas, com luz do dia, de cada detalhe pedido.";
  }

  return (
    <section className="secao">
      <div className="wrap pilha-g" style={{ maxWidth: 820 }}>
        <div className="pilha">
          <span className="mudo">
            {a.tipo_peca} {marca?.nome ?? a.marca} · {dataBR(a.criado_em)}
          </span>
          {a.status === "processando" ? (
            <h1 className="veredito-grande v-neutro">ANALISANDO</h1>
          ) : (
            <h1 className={`veredito-grande ${ui.texto}`}>{ui.rotulo}</h1>
          )}
          {resumo ? <p className="lead" style={{ fontSize: 17 }}>{resumo}</p> : null}
          {a.credito_devolvido ? <p className="mudo">O crédito desta análise voltou para o seu saldo.</p> : null}
          {a.modo === "simulado" ? (
            <p className="aviso"><b>Resultado simulado.</b> A IA ainda não está ligada; este resultado serve só para testar o site.</p>
          ) : null}
        </div>

        {a.veredito === "FALSA" && resposta?.diferencas_encontradas.length ? (
          <div className="pilha">
            <h2 className="titulo" style={{ fontSize: 18 }}>Onde difere da original</h2>
            <div className="lista">
              {resposta.diferencas_encontradas.map((d, i) => (
                <div key={i} className="pilha" style={{ gap: 6 }}>
                  <b>{marca?.pontos.find((p) => p.id === d.id)?.ponto ?? d.id}</b>
                  <span className="mudo">Foto: {nomeFoto(d.foto)}</span>
                  <span>Na original: {d.esperado}</span>
                  <span className="v-bad">Nesta peça: {d.encontrado}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {a.veredito === "INCONCLUSIVO" && resposta?.fotos_para_refazer.length ? (
          <div className="pilha">
            <h2 className="titulo" style={{ fontSize: 18 }}>Fotos para refazer</h2>
            <div className="lista">
              {resposta.fotos_para_refazer.map((f, i) => (
                <div key={i} className="pilha" style={{ gap: 4 }}>
                  <b>{nomeFoto(f.foto)}</b>
                  <span className="mudo">{f.instrucao}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {resposta?.pontos_verificados.length ? (
          <div className="pilha">
            <h2 className="titulo" style={{ fontSize: 18 }}>Pontos conferidos</h2>
            <div className="lista">
              {resposta.pontos_verificados.map((p) => (
                <div key={p.id} className="item-ponto">
                  <span className={`res-${p.resultado}`} style={{ fontSize: 14 }}>{RESULTADO_TEXTO[p.resultado]}</span>
                  <div className="pilha" style={{ gap: 2 }}>
                    <span>{p.ponto}{p.critico ? <span className="mudo"> · essencial</span> : null}</span>
                    <span className="mudo">{p.observacao}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {links && links.length ? (
          <div className="pilha">
            <h2 className="titulo" style={{ fontSize: 18 }}>Suas fotos</h2>
            <div className="fotos-mini">
              {fotosSalvas.map((f, i) =>
                links[i]?.signedUrl ? (
                  <figure key={f.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={links[i].signedUrl!} alt={nomeFoto(f.id)} />
                    <figcaption>{nomeFoto(f.id)}</figcaption>
                  </figure>
                ) : null,
              )}
            </div>
          </div>
        ) : null}

        <div className="linha-botoes">
          {a.veredito === "ORIGINAL" ? (
            <button className="btn" disabled title="Chega na próxima etapa">Certificado (em breve)</button>
          ) : null}
          <Link href={marca ? `/analisar/${marca.slug}` : "/analisar"} className={a.veredito === "ORIGINAL" ? "btn2" : "btn"}>
            {a.veredito === "INCONCLUSIVO" ? "Enviar fotos de novo" : "Autenticar outra peça"}
          </Link>
          <Link href="/painel" className="btn2">Voltar ao painel</Link>
        </div>
        <p className="codigo" style={{ fontSize: 12 }}>Análise {a.id.slice(0, 8).toUpperCase()}</p>
      </div>
    </section>
  );
}
