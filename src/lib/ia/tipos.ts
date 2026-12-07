import { z } from "zod";

// Formato JSON que a IA devolve (fidele/prompt-autenticador.md, "Formato da resposta").

export const VEREDITOS = ["ORIGINAL", "FALSA", "INCONCLUSIVO"] as const;
export type Veredito = (typeof VEREDITOS)[number];

const textoOuNull = z.string().nullable().optional().transform((v) => v ?? null);

export const respostaIASchema = z.object({
  veredito: z.enum(VEREDITOS),
  confianca: z.number().min(0).max(1),
  marca_identificada: textoOuNull,
  fotos: z
    .array(
      z.object({
        foto: z.string(),
        aprovada: z.boolean(),
        problema: textoOuNull,
      }),
    )
    .default([]),
  pontos_verificados: z
    .array(
      z.object({
        id: z.string(),
        ponto: z.string(),
        critico: z.boolean(),
        resultado: z.enum(["confere", "diverge", "nao_visivel"]),
        foto: z.string(),
        observacao: z.string(),
      }),
    )
    .default([]),
  diferencas_encontradas: z
    .array(
      z.object({
        id: z.string(),
        foto: z.string(),
        esperado: z.string(),
        encontrado: z.string(),
      }),
    )
    .default([]),
  fotos_para_refazer: z
    .array(z.object({ foto: z.string(), instrucao: z.string() }))
    .default([]),
  resumo_para_cliente: z.string(),
});

export type RespostaIA = z.infer<typeof respostaIASchema>;

/** Ajustes da decisão (valores iniciais do prompt-autenticador.md). */
export const AJUSTES = {
  confiancaMinimaOriginal: 0.9,
  maxSecundariosNaoVisiveis: 1,
};

/** Tenta ler o JSON da resposta da IA. Devolve null se não der. */
export function lerRespostaIA(texto: string): RespostaIA | null {
  const inicio = texto.indexOf("{");
  const fim = texto.lastIndexOf("}");
  if (inicio < 0 || fim <= inicio) return null;
  try {
    const bruto = JSON.parse(texto.slice(inicio, fim + 1));
    const r = respostaIASchema.safeParse(bruto);
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}
