import "server-only";
import { iaConfigurada } from "@/lib/env";
import type { Marca } from "@/lib/marcas";
import { chamarIA, type FotoParaIA } from "./anthropic";
import { VERSAO_PROMPT } from "./prompt-principal";
import { respostaSimulada } from "./simulada";
import { lerRespostaIA, type RespostaIA, type Veredito } from "./tipos";
import { aplicarTravas } from "./travas";

export type ResultadoAnalise = {
  modo: "simulado" | "ia";
  modelo: string | null;
  vereditoIA: Veredito | null;
  veredito: Veredito;
  motivoTrava: string | null;
  resposta: RespostaIA | null;
  respostaBruta: string | null;
  versaoPrompt: string;
  versaoChecklist: string;
};

export function usaIAReal(marca: Marca): boolean {
  return iaConfigurada() && marca.checklistPronto;
}

export async function analisarPeca(args: {
  marca: Marca;
  tipoDePeca: string;
  fotos: FotoParaIA[];
  simulacao: Veredito;
}): Promise<ResultadoAnalise> {
  const { marca, tipoDePeca, fotos, simulacao } = args;
  const base = { versaoPrompt: VERSAO_PROMPT, versaoChecklist: marca.versaoChecklist };

  if (!usaIAReal(marca)) {
    const resposta = respostaSimulada(marca, fotos.map((f) => f.id), simulacao);
    const decisao = aplicarTravas(resposta, marca);
    return {
      ...base,
      modo: "simulado",
      modelo: null,
      vereditoIA: resposta.veredito,
      ...decisao,
      resposta,
      respostaBruta: null,
    };
  }

  // JSON inválido: tenta de novo uma vez. Falhou de novo: Inconclusivo.
  let ultimoTexto: string | null = null;
  let modelo: string | null = null;
  let motivo = "resposta fora do formato";
  for (let tentativa = 0; tentativa < 2; tentativa++) {
    const chamada = await chamarIA(marca, tipoDePeca, fotos);
    if (!chamada.ok) {
      motivo = chamada.motivo;
      continue;
    }
    ultimoTexto = chamada.texto;
    modelo = chamada.modelo;
    const resposta = lerRespostaIA(chamada.texto);
    if (resposta) {
      const decisao = aplicarTravas(resposta, marca);
      return { ...base, modo: "ia", modelo, vereditoIA: resposta.veredito, ...decisao, resposta, respostaBruta: chamada.texto };
    }
  }
  return {
    ...base,
    modo: "ia",
    modelo,
    vereditoIA: null,
    veredito: "INCONCLUSIVO",
    motivoTrava: motivo,
    resposta: null,
    respostaBruta: ultimoTexto,
  };
}
