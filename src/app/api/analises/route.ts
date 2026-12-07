import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseConfigurado } from "@/lib/env";
import { analisarPeca } from "@/lib/ia/analisar";
import { VEREDITOS } from "@/lib/ia/tipos";
import { buscarMarca } from "@/lib/marcas";
import { criarClienteAdmin, usuarioAtual } from "@/lib/supabase/server";

// A análise de verdade pode levar mais de um minuto.
export const maxDuration = 300;

const pedidoSchema = z.object({
  analiseId: z.uuid(),
  marca: z.string(),
  tipoPeca: z.string(),
  fotos: z.array(z.object({ id: z.string(), caminho: z.string() })).min(1).max(12),
  simulacao: z.enum(VEREDITOS).default("ORIGINAL"),
});

function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status });
}

export async function POST(request: Request) {
  if (!supabaseConfigurado()) return erro("O site ainda não está ligado ao Supabase.", 503);

  const user = await usuarioAtual();
  if (!user) return erro("Entre na sua conta para enviar uma peça.", 401);

  const pedido = pedidoSchema.safeParse(await request.json().catch(() => null));
  if (!pedido.success) return erro("Pedido inválido.", 400);
  const { analiseId, tipoPeca, fotos, simulacao } = pedido.data;

  const marca = buscarMarca(pedido.data.marca);
  if (!marca) return erro("Marca não atendida.", 400);
  if (!marca.tiposDePeca.includes(tipoPeca)) return erro("Tipo de peça não atendido.", 400);

  // As fotos têm que estar na pasta desta pessoa e desta análise,
  // uma por ângulo, e todas as obrigatórias precisam ter vindo.
  const prefixo = `${user.id}/${analiseId}/`;
  const idsValidos = new Set(marca.fotos.map((f) => f.id));
  const vistos = new Set<string>();
  for (const f of fotos) {
    if (!idsValidos.has(f.id) || vistos.has(f.id)) return erro("Foto inválida.", 400);
    if (!f.caminho.startsWith(prefixo) || f.caminho.includes("..")) return erro("Foto inválida.", 400);
    vistos.add(f.id);
  }
  const faltando = marca.fotos.filter((f) => f.obrigatoria && !vistos.has(f.id));
  if (faltando.length) {
    return erro(`Faltam fotos: ${faltando.map((f) => f.nome).join(", ")}.`, 400);
  }

  const admin = criarClienteAdmin();

  const { error: erroInsert } = await admin.from("analises").insert({
    id: analiseId,
    usuario_id: user.id,
    marca: marca.slug,
    tipo_peca: tipoPeca,
    fotos,
  });
  if (erroInsert) return erro("Não foi possível registrar a análise.", 409);

  const { data: debitou, error: erroDebito } = await admin.rpc("debitar_credito", {
    p_usuario: user.id,
    p_analise: analiseId,
  });
  if (erroDebito || !debitou) {
    await admin.from("analises").delete().eq("id", analiseId);
    return erro("Você não tem créditos. Pegue créditos de teste no painel.", 402);
  }

  try {
    // Links temporários das fotos para a IA baixar.
    const { data: links, error: erroLinks } = await admin.storage
      .from("fotos")
      .createSignedUrls(fotos.map((f) => f.caminho), 60 * 15);
    if (erroLinks || !links || links.some((l) => !l.signedUrl)) {
      throw new Error("fotos não encontradas");
    }
    const fotosIA = fotos.map((f, i) => ({
      id: f.id,
      nome: marca.fotos.find((x) => x.id === f.id)!.nome,
      url: links[i].signedUrl!,
    }));

    const r = await analisarPeca({ marca, tipoDePeca: tipoPeca, fotos: fotosIA, simulacao });

    await admin
      .from("analises")
      .update({
        status: "concluida",
        veredito: r.veredito,
        veredito_ia: r.vereditoIA,
        motivo_trava: r.motivoTrava,
        confianca: r.resposta?.confianca ?? null,
        resposta: r.resposta,
        resposta_bruta: r.respostaBruta,
        modo: r.modo,
        modelo: r.modelo,
        versao_prompt: r.versaoPrompt,
        versao_checklist: r.versaoChecklist,
        concluido_em: new Date().toISOString(),
      })
      .eq("id", analiseId);

    // Inconclusivo devolve o crédito.
    if (r.veredito === "INCONCLUSIVO") {
      await admin.rpc("devolver_credito", {
        p_usuario: user.id,
        p_analise: analiseId,
        p_motivo: "inconclusivo",
      });
    }

    return NextResponse.json({ id: analiseId });
  } catch (e) {
    console.error("Falha na análise", analiseId, e);
    await admin
      .from("analises")
      .update({ status: "erro", veredito: "INCONCLUSIVO", motivo_trava: "erro no servidor", concluido_em: new Date().toISOString() })
      .eq("id", analiseId);
    await admin.rpc("devolver_credito", { p_usuario: user.id, p_analise: analiseId, p_motivo: "erro" });
    return erro("Algo deu errado na análise. Seu crédito foi devolvido.", 500);
  }
}
