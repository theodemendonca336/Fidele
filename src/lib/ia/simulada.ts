import type { Marca } from "@/lib/marcas";
import type { RespostaIA, Veredito } from "./tipos";

/**
 * Resposta falsa, no mesmo formato da IA, para testar o site antes de
 * existir chave da Anthropic e checklist pronto.
 */
export function respostaSimulada(
  marca: Marca,
  fotosEnviadas: string[],
  desejado: Veredito,
): RespostaIA {
  const enviadas = new Set(fotosEnviadas);
  const fotos = marca.fotos
    .filter((f) => enviadas.has(f.id))
    .map((f) => ({ foto: f.id, aprovada: true, problema: null as string | null }));

  const criticoDiverge = marca.pontos.find((p) => p.critico)!;
  const fotoRefazer = marca.fotos.find((f) => f.obrigatoria && f.ilustracao !== "peca-inteira") ?? marca.fotos[0];

  const pontos_verificados = marca.pontos.map((p) => {
    let resultado: "confere" | "diverge" | "nao_visivel" = enviadas.has(p.foto) ? "confere" : "nao_visivel";
    let observacao = enviadas.has(p.foto)
      ? "Simulação: o ponto bate com a referência original."
      : "Simulação: foto não enviada.";
    if (desejado === "FALSA" && p.id === criticoDiverge.id) {
      resultado = "diverge";
      observacao = "Simulação: o acabamento é diferente do esperado na peça original.";
    }
    if (desejado === "INCONCLUSIVO" && p.foto === fotoRefazer.id) {
      resultado = "nao_visivel";
      observacao = "Simulação: a foto está desfocada e não dá para conferir.";
    }
    return { id: p.id, ponto: p.ponto, critico: p.critico, resultado, foto: p.foto, observacao };
  });

  if (desejado === "INCONCLUSIVO") {
    const f = fotos.find((x) => x.foto === fotoRefazer.id);
    if (f) {
      f.aprovada = false;
      f.problema = "Foto desfocada (simulação).";
    }
  }

  const resumos: Record<Veredito, string> = {
    ORIGINAL: `Simulação de teste: todos os pontos conferidos batem com uma peça ${marca.nome} original.`,
    FALSA: `Simulação de teste: o ponto "${criticoDiverge.ponto}" é diferente do que se vê numa peça ${marca.nome} original.`,
    INCONCLUSIVO: `Simulação de teste: não deu para concluir porque a foto "${fotoRefazer.nome}" não está nítida. Seu crédito foi devolvido.`,
  };

  return {
    veredito: desejado,
    confianca: desejado === "ORIGINAL" ? 0.95 : desejado === "FALSA" ? 0.9 : 0.4,
    marca_identificada: marca.nome,
    fotos,
    pontos_verificados,
    diferencas_encontradas:
      desejado === "FALSA"
        ? [
            {
              id: criticoDiverge.id,
              foto: criticoDiverge.foto,
              esperado: "Acabamento como na peça original (simulação).",
              encontrado: "Acabamento diferente do original (simulação).",
            },
          ]
        : [],
    fotos_para_refazer:
      desejado === "INCONCLUSIVO"
        ? [{ foto: fotoRefazer.id, instrucao: "Chegue mais perto, com luz do dia, e espere o foco antes de tirar." }]
        : [],
    resumo_para_cliente: resumos[desejado],
  };
}
