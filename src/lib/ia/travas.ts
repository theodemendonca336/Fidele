import type { Marca } from "@/lib/marcas";
import { AJUSTES, type RespostaIA, type Veredito } from "./tipos";

export type Decisao = {
  veredito: Veredito;
  /** Por que o site mudou o veredito da IA (null se não mudou). */
  motivoTrava: string | null;
};

/**
 * Travas do lado do site (prompt-autenticador.md, parte 3). A IA pode se
 * contradizer; o site nunca mostra ORIGINAL sem todas as condições.
 * Os pontos críticos vêm do NOSSO checklist, não do que a IA marcou.
 */
export function aplicarTravas(
  resposta: RespostaIA,
  marca: Marca,
  ajustes = AJUSTES,
): Decisao {
  const porId = new Map(resposta.pontos_verificados.map((p) => [p.id, p]));

  if (resposta.veredito === "ORIGINAL") {
    if (resposta.confianca < ajustes.confiancaMinimaOriginal) {
      return inconclusivo(`confiança ${resposta.confianca} abaixo do mínimo ${ajustes.confiancaMinimaOriginal}`);
    }
    for (const ponto of marca.pontos.filter((p) => p.critico)) {
      const r = porId.get(ponto.id);
      if (!r || r.resultado !== "confere") {
        return inconclusivo(`ponto crítico ${ponto.id} não está "confere"`);
      }
    }
    if (resposta.pontos_verificados.some((p) => p.resultado === "diverge")) {
      return inconclusivo("há ponto com divergência");
    }
    const secundariosNaoVisiveis = marca.pontos
      .filter((p) => !p.critico)
      .filter((p) => (porId.get(p.id)?.resultado ?? "nao_visivel") === "nao_visivel").length;
    if (secundariosNaoVisiveis > ajustes.maxSecundariosNaoVisiveis) {
      return inconclusivo(`${secundariosNaoVisiveis} pontos secundários sem conferir`);
    }
    if (resposta.fotos.some((f) => !f.aprovada)) {
      return inconclusivo("alguma foto foi reprovada");
    }
    return { veredito: "ORIGINAL", motivoTrava: null };
  }

  if (resposta.veredito === "FALSA") {
    if (resposta.diferencas_encontradas.length === 0) {
      return inconclusivo("FALSA sem diferenças apontadas");
    }
    return { veredito: "FALSA", motivoTrava: null };
  }

  return { veredito: "INCONCLUSIVO", motivoTrava: null };
}

function inconclusivo(motivo: string): Decisao {
  return { veredito: "INCONCLUSIVO", motivoTrava: motivo };
}
