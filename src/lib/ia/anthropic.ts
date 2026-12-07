import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { Marca } from "@/lib/marcas";
import { montarPromptSistema } from "./prompt";

export type FotoParaIA = { id: string; nome: string; url: string };


export type ChamadaIA =
  | { ok: true; texto: string; modelo: string }
  | { ok: false; motivo: string };

/**
 * Chama a API da Anthropic com o prompt da marca e as fotos (por link
 * assinado do Supabase). Só é usada quando ANTHROPIC_API_KEY existe e o
 * checklist da marca está pronto.
 */
export async function chamarIA(
  marca: Marca,
  tipoDePeca: string,
  fotos: FotoParaIA[],
): Promise<ChamadaIA> {
  const client = new Anthropic();
  const modelo = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

  const conteudo: Anthropic.Beta.BetaContentBlockParam[] = [];
  for (const f of fotos) {
    conteudo.push({ type: "text", text: `Foto do cliente: ${f.id} (${f.nome})` });
    conteudo.push({ type: "image", source: { type: "url", url: f.url } });
  }
  conteudo.push({
    type: "text",
    text: "Analise as fotos acima seguindo as regras e responda somente com o objeto JSON.",
  });

  try {
    const stream = client.beta.messages.stream({
      model: modelo,
      max_tokens: 32000,
      thinking: { type: "adaptive" },
      output_config: { effort: "high" },
      // Se a IA principal recusar, a API tenta outro modelo na mesma chamada.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: montarPromptSistema(marca, tipoDePeca),
      messages: [{ role: "user", content: conteudo }],
    });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === "refusal") return { ok: false, motivo: "recusa" };
    if (msg.stop_reason === "max_tokens") return { ok: false, motivo: "resposta cortada" };
    const texto = msg.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
      .map((b) => b.text)
      .join("");
    return { ok: true, texto, modelo: msg.model };
  } catch (erro) {
    if (erro instanceof Anthropic.RateLimitError) return { ok: false, motivo: "limite de uso" };
    if (erro instanceof Anthropic.AuthenticationError) return { ok: false, motivo: "chave inválida" };
    if (erro instanceof Anthropic.APIError) return { ok: false, motivo: `erro da API ${erro.status}` };
    return { ok: false, motivo: "falha de conexão" };
  }
}
