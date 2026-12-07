import Link from "next/link";
import { MARCAS } from "@/lib/marcas";

export default function Inicio() {
  return (
    <>
      <section className="secao" style={{ textAlign: "center" }}>
        <div className="wrap pilha-g" style={{ justifyItems: "center" }}>
          <h1 className="titulo-grande">FIDÈLE</h1>
          <p className="lead" style={{ fontSize: 18 }}>
            Envie fotos da sua peça de grife e receba o veredito: original, falsa ou inconclusivo.
            Quando não dá para ter certeza, seu crédito volta.
          </p>
          <div className="linha-botoes" style={{ justifyContent: "center" }}>
            <Link href="/analisar" className="btn">Autenticar uma peça</Link>
            <a href="#como-funciona" className="btn2">Como funciona</a>
          </div>
        </div>
      </section>

      <section className="secao" id="como-funciona">
        <div className="wrap pilha-g">
          <h2 className="titulo">Como funciona</h2>
          <div className="passos">
            <div className="pilha">
              <span className="n">01</span>
              <b>Escolha a marca</b>
              <p className="mudo">Cada marca tem a sua lista de fotos, com exemplos de como tirar cada uma.</p>
            </div>
            <div className="pilha">
              <span className="n">02</span>
              <b>Fotografe os detalhes</b>
              <p className="mudo">Etiquetas, logo, ferragens. Luz do dia e foco bem feito fazem toda a diferença.</p>
            </div>
            <div className="pilha">
              <span className="n">03</span>
              <b>Receba o veredito</b>
              <p className="mudo">Se for falsa, mostramos onde difere da original. Inconclusivo devolve o crédito.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="secao">
        <div className="wrap pilha-g">
          <h2 className="titulo">Marcas</h2>
          <div className="grade">
            {MARCAS.map((m) => (
              <Link key={m.slug} href={`/analisar/${m.slug}`} className="marca-card">
                <b>{m.nome}</b>
                <span>{m.descricao}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
