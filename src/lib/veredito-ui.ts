export const VEREDITO_UI = {
  ORIGINAL: { rotulo: "ORIGINAL", chip: "ok", texto: "v-ok" },
  FALSA: { rotulo: "FALSA", chip: "bad", texto: "v-bad" },
  INCONCLUSIVO: { rotulo: "INCONCLUSIVO", chip: "neutro", texto: "v-neutro" },
} as const;

export type VereditoChave = keyof typeof VEREDITO_UI;

export function uiDoVeredito(v: string | null | undefined) {
  return VEREDITO_UI[(v as VereditoChave) ?? "INCONCLUSIVO"] ?? VEREDITO_UI.INCONCLUSIVO;
}

export function dataBR(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
}
