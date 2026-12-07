"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IlustracaoFoto } from "@/components/IlustracaoFoto";
import type { Marca } from "@/lib/marcas";
import { criarClienteNavegador } from "@/lib/supabase/client";

type Veredito = "ORIGINAL" | "FALSA" | "INCONCLUSIVO";
type FotoEscolhida = { blob: Blob; preview: string };

const LADO_MAXIMO = 1600; // a IA enxerga até ~1568 px; mais que isso só pesa.

/** Reduz a foto e converte para JPEG antes de enviar. */
async function prepararFoto(arquivo: File): Promise<Blob> {
  const bitmap = await createImageBitmap(arquivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("falha ao converter"))), "image/jpeg", 0.9),
  );
}

export function EnvioGuiado({
  marca,
  usuarioId,
  creditos,
  modoSimulado,
}: {
  marca: Marca;
  usuarioId: string;
  creditos: number;
  modoSimulado: boolean;
}) {
  const router = useRouter();
  const [tipoPeca, setTipoPeca] = useState(marca.tiposDePeca.length === 1 ? marca.tiposDePeca[0] : "");
  const [fotos, setFotos] = useState<Record<string, FotoEscolhida>>({});
  const [simulacao, setSimulacao] = useState<Veredito>("ORIGINAL");
  const [progresso, setProgresso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const fotosRef = useRef(fotos);
  useEffect(() => {
    fotosRef.current = fotos;
  }, [fotos]);
  useEffect(() => () => Object.values(fotosRef.current).forEach((f) => URL.revokeObjectURL(f.preview)), []);

  const obrigatoriasFaltando = marca.fotos.filter((f) => f.obrigatoria && !fotos[f.id]);
  const pronto = Boolean(tipoPeca) && obrigatoriasFaltando.length === 0 && creditos > 0 && !progresso;

  async function escolher(fotoId: string, arquivo: File | undefined) {
    if (!arquivo) return;
    setErro(null);
    try {
      const blob = await prepararFoto(arquivo);
      setFotos((atual) => {
        if (atual[fotoId]) URL.revokeObjectURL(atual[fotoId].preview);
        return { ...atual, [fotoId]: { blob, preview: URL.createObjectURL(blob) } };
      });
    } catch {
      setErro("Não deu para abrir essa foto. Tente outra, em JPG ou PNG.");
    }
  }

  async function enviar() {
    if (!pronto) return;
    setErro(null);
    const analiseId = crypto.randomUUID();
    const supabase = criarClienteNavegador();
    const enviadas: { id: string; caminho: string }[] = [];
    try {
      const lista = marca.fotos.filter((f) => fotos[f.id]);
      for (const [i, f] of lista.entries()) {
        setProgresso(`Enviando foto ${i + 1} de ${lista.length}...`);
        const caminho = `${usuarioId}/${analiseId}/${f.id}.jpg`;
        const { error } = await supabase.storage
          .from("fotos")
          .upload(caminho, fotos[f.id].blob, { contentType: "image/jpeg", upsert: false });
        if (error) throw new Error("upload");
        enviadas.push({ id: f.id, caminho });
      }
      setProgresso("Analisando a peça. Isso pode levar até um minuto...");
      const r = await fetch("/api/analises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analiseId, marca: marca.slug, tipoPeca, fotos: enviadas, simulacao }),
      });
      const corpo = await r.json().catch(() => null);
      if (!r.ok) throw new Error(corpo?.erro ?? "Falha na análise.");
      router.push(`/resultado/${corpo.id}`);
      router.refresh();
    } catch (e) {
      setProgresso(null);
      setErro(
        e instanceof Error && e.message !== "upload"
          ? e.message
          : "Não foi possível enviar as fotos. Confira a internet e tente de novo.",
      );
    }
  }

  return (
    <div className="pilha-g">
      {creditos <= 0 ? (
        <p className="aviso">
          <b>Você está sem créditos.</b> <Link href="/painel">Pegue créditos de teste no painel</Link> para continuar.
        </p>
      ) : null}

      <div className="pilha">
        <b>Tipo de peça</b>
        <div className="opcoes" role="group" aria-label="Tipo de peça">
          {marca.tiposDePeca.map((t) => (
            <button key={t} type="button" className="opcao" aria-pressed={tipoPeca === t} onClick={() => setTipoPeca(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="pilha">
        {marca.fotos.map((f, i) => {
          const escolhida = fotos[f.id];
          return (
            <div key={f.id} className="passo-foto">
              <div className="exemplo">
                {escolhida ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={escolhida.preview} alt={`Sua foto: ${f.nome}`} />
                ) : (
                  <>
                    <IlustracaoFoto tipo={f.ilustracao} />
                    <small>exemplo</small>
                  </>
                )}
              </div>
              <div className="pilha" style={{ gap: 10 }}>
                <h3>
                  <span className="codigo" style={{ fontSize: 13 }}>{String(i + 1).padStart(2, "0")}</span>
                  {f.nome}
                  <span className="etiqueta-tag">{f.obrigatoria ? "obrigatória" : "opcional"}</span>
                </h3>
                <p style={{ color: "var(--cinza)" }}>{f.instrucao}</p>
                <ul>
                  {f.dicas.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <div className="linha-botoes" style={{ alignItems: "center" }}>
                  <label className="btn2" style={{ padding: "10px 16px" }}>
                    {escolhida ? "Trocar foto" : "Tirar ou escolher foto"}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        escolher(f.id, e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {escolhida ? <span className="enviada">Foto pronta</span> : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modoSimulado ? (
        <div className="aviso pilha" style={{ gap: 10 }}>
          <div>
            <b>Modo de teste.</b> A IA ainda não está ligada para esta marca, então o resultado é simulado.
            Escolha qual resultado quer ver:
          </div>
          <div className="opcoes">
            {(["ORIGINAL", "FALSA", "INCONCLUSIVO"] as const).map((v) => (
              <button key={v} type="button" className="opcao" aria-pressed={simulacao === v} onClick={() => setSimulacao(v)}>
                {v.charAt(0) + v.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="pilha">
        {erro ? <p className="erro">{erro}</p> : null}
        <button className="btn btn-largo" onClick={enviar} disabled={!pronto}>
          {progresso ?? "Enviar para análise · 1 crédito"}
        </button>
        {!tipoPeca ? <p className="mudo">Escolha o tipo de peça.</p> : null}
        {tipoPeca && obrigatoriasFaltando.length ? (
          <p className="mudo">Faltam: {obrigatoriasFaltando.map((f) => f.nome).join(", ")}.</p>
        ) : null}
      </div>
    </div>
  );
}
