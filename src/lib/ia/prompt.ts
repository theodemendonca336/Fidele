import { checklistTexto, type Marca } from "@/lib/marcas";
import { PROMPT_PRINCIPAL } from "./prompt-principal";
import { AJUSTES } from "./tipos";

export function montarPromptSistema(marca: Marca, tipoDePeca: string): string {
  return PROMPT_PRINCIPAL.replaceAll("{{MARCA}}", marca.nome)
    .replaceAll("{{TIPO_DE_PECA}}", tipoDePeca)
    .replaceAll("{{CHECKLIST_DA_MARCA}}", checklistTexto(marca))
    .replaceAll("{{MAX_SECUNDARIOS_NAO_VISIVEIS}}", String(AJUSTES.maxSecundariosNaoVisiveis))
    .replaceAll("{{CONFIANCA_MINIMA_ORIGINAL}}", AJUSTES.confiancaMinimaOriginal.toFixed(2).replace(".", ","));
}
