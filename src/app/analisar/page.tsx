import Link from "next/link";
import { MARCAS } from "@/lib/marcas";

export default function EscolherMarca() {
  return (
    <section className="secao">
      <div className="wrap pilha-g">
        <div className="pilha">
          <h1 className="titulo">Qual é a marca?</h1>
          <p className="lead">Escolha a marca da peça. Cada uma tem a sua lista de fotos.</p>
        </div>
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
  );
}
