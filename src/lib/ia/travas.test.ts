import { describe, expect, it } from "vitest";
import { buscarMarca, checklistTexto, MARCAS } from "@/lib/marcas";
import { montarPromptSistema } from "./prompt";
import { respostaSimulada } from "./simulada";
import { lerRespostaIA, type RespostaIA } from "./tipos";
import { aplicarTravas } from "./travas";

const marca = buscarMarca("ralph-lauren")!;
const todasAsFotos = marca.fotos.map((f) => f.id);

function original(): RespostaIA {
  return respostaSimulada(marca, todasAsFotos, "ORIGINAL");
}

describe("aplicarTravas", () => {
  it("mantém um ORIGINAL que cumpre todas as condições", () => {
    expect(aplicarTravas(original(), marca)).toEqual({ veredito: "ORIGINAL", motivoTrava: null });
  });

  it("rebaixa ORIGINAL com confiança abaixo de 0,90", () => {
    const r = { ...original(), confianca: 0.89 };
    expect(aplicarTravas(r, marca).veredito).toBe("INCONCLUSIVO");
  });

  it("rebaixa ORIGINAL com ponto crítico não visível", () => {
    const r = original();
    r.pontos_verificados[0].resultado = "nao_visivel";
    expect(aplicarTravas(r, marca).veredito).toBe("INCONCLUSIVO");
  });

  it("rebaixa ORIGINAL quando falta um ponto crítico na resposta", () => {
    const r = original();
    r.pontos_verificados = r.pontos_verificados.filter((p) => p.id !== "RL-02");
    expect(aplicarTravas(r, marca).veredito).toBe("INCONCLUSIVO");
  });

  it("não confia no campo 'critico' que a IA devolve", () => {
    const r = original();
    r.pontos_verificados[0].critico = false;
    r.pontos_verificados[0].resultado = "nao_visivel";
    expect(aplicarTravas(r, marca).veredito).toBe("INCONCLUSIVO");
  });

  it("rebaixa ORIGINAL com qualquer divergência, mesmo secundária", () => {
    const r = original();
    r.pontos_verificados[4].resultado = "diverge";
    expect(aplicarTravas(r, marca).veredito).toBe("INCONCLUSIVO");
  });

  it("aceita 1 secundário não visível, mas não 2", () => {
    const um = original();
    um.pontos_verificados[4].resultado = "nao_visivel";
    expect(aplicarTravas(um, marca).veredito).toBe("ORIGINAL");
    const dois = original();
    dois.pontos_verificados[3].resultado = "nao_visivel";
    dois.pontos_verificados[4].resultado = "nao_visivel";
    expect(aplicarTravas(dois, marca).veredito).toBe("INCONCLUSIVO");
  });

  it("rebaixa ORIGINAL com foto reprovada", () => {
    const r = original();
    r.fotos[0].aprovada = false;
    expect(aplicarTravas(r, marca).veredito).toBe("INCONCLUSIVO");
  });

  it("rebaixa FALSA sem diferenças apontadas", () => {
    const r = { ...respostaSimulada(marca, todasAsFotos, "FALSA"), diferencas_encontradas: [] };
    expect(aplicarTravas(r, marca).veredito).toBe("INCONCLUSIVO");
  });

  it("mantém FALSA com diferença apontada", () => {
    expect(aplicarTravas(respostaSimulada(marca, todasAsFotos, "FALSA"), marca).veredito).toBe("FALSA");
  });
});

describe("respostas simuladas", () => {
  it.each(MARCAS.map((m) => m.slug))("%s: os três vereditos passam pelas travas sem mudar", (slug) => {
    const m = buscarMarca(slug)!;
    const ids = m.fotos.map((f) => f.id);
    for (const v of ["ORIGINAL", "FALSA", "INCONCLUSIVO"] as const) {
      expect(aplicarTravas(respostaSimulada(m, ids, v), m).veredito).toBe(v);
    }
  });
});

describe("lerRespostaIA", () => {
  it("lê JSON puro e JSON dentro de bloco de código", () => {
    const json = JSON.stringify(original());
    expect(lerRespostaIA(json)?.veredito).toBe("ORIGINAL");
    expect(lerRespostaIA("```json\n" + json + "\n```")?.veredito).toBe("ORIGINAL");
  });

  it("recusa texto sem JSON, JSON quebrado ou fora do formato", () => {
    expect(lerRespostaIA("A peça parece original.")).toBeNull();
    expect(lerRespostaIA('{"veredito": "ORIGINAL",')).toBeNull();
    expect(lerRespostaIA('{"veredito": "TALVEZ", "confianca": 1, "resumo_para_cliente": "x"}')).toBeNull();
    expect(lerRespostaIA('{"veredito": "ORIGINAL", "confianca": 1.5, "resumo_para_cliente": "x"}')).toBeNull();
  });
});

describe("marcas", () => {
  it("todo ponto do checklist aponta para uma foto pedida e pelo menos um é crítico", () => {
    for (const m of MARCAS) {
      const ids = new Set(m.fotos.map((f) => f.id));
      expect(m.pontos.every((p) => ids.has(p.foto))).toBe(true);
      expect(m.pontos.some((p) => p.critico)).toBe(true);
      expect(new Set(m.pontos.map((p) => p.id)).size).toBe(m.pontos.length);
    }
  });

  it("o prompt montado não deixa nenhum {{CAMPO}} sem preencher", () => {
    const p = montarPromptSistema(marca, "Camisa polo");
    expect(p).not.toMatch(/\{\{[A-Z_]+\}\}/);
    expect(p).toContain("Marca informada pelo cliente: Ralph Lauren");
    expect(p).toContain("pelo menos 0,90");
  });

  it("o texto do checklist segue o modelo do prompt", () => {
    const t = checklistTexto(marca);
    expect(t).toContain("MARCA: Ralph Lauren");
    expect(t).toContain("FOTOS OBRIGATÓRIAS:");
    expect(t).toContain("[RL-01] CRÍTICO | foto: logo_bordado");
  });
});
