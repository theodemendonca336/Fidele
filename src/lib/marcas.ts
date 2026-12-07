// Configuração de cada marca: fotos pedidas no envio guiado e pontos do
// checklist. A lista de fotos alimenta a tela de envio e o prompt da IA,
// como pede fidele/prompt-autenticador.md.
//
// IMPORTANTE: os checklists abaixo são RASCUNHOS. O conteúdo "como é a
// original / erro típico da réplica" sai da Etapa 1 do plano. Enquanto
// `checklistPronto` for false, a marca nunca vai para a IA de verdade:
// o site usa a resposta simulada, mesmo com a chave da Anthropic ligada.

export type Ilustracao =
  | "peca-inteira"
  | "logo"
  | "etiqueta"
  | "etiqueta-lavagem"
  | "botoes"
  | "ferragem"
  | "costura"
  | "par-de-cima"
  | "palmilha"
  | "fivela"
  | "sola"
  | "lateral"
  | "cordao"
  | "bolso";

export type FotoPedida = {
  id: string;
  nome: string;
  instrucao: string;
  dicas: string[];
  ilustracao: Ilustracao;
  obrigatoria: boolean;
};

export type PontoChecklist = {
  id: string;
  ponto: string;
  critico: boolean;
  foto: string;
  original?: string;
  replicaTipica?: string;
};

export type Marca = {
  slug: string;
  nome: string;
  descricao: string;
  tiposDePeca: string[];
  fotos: FotoPedida[];
  pontos: PontoChecklist[];
  variacoesLegitimas: string[];
  defeitosDeReplica: string[];
  checklistPronto: boolean;
  versaoChecklist: string;
};

const DICAS_GERAIS = [
  "Luz do dia, perto de uma janela, sem flash.",
  "Celular parado e foco no detalhe antes de tirar.",
  "Sem filtro, sem zoom digital e sem print de anúncio.",
];

function foto(
  id: string,
  nome: string,
  instrucao: string,
  ilustracao: Ilustracao,
  dicasExtras: string[] = [],
  obrigatoria = true,
): FotoPedida {
  return {
    id,
    nome,
    instrucao,
    ilustracao,
    obrigatoria,
    dicas: [...dicasExtras, ...DICAS_GERAIS],
  };
}

export const MARCAS: Marca[] = [
  {
    slug: "ralph-lauren",
    nome: "Ralph Lauren",
    descricao: "Polos, camisas sociais e suéteres.",
    tiposDePeca: ["Camisa polo", "Camisa social", "Suéter"],
    fotos: [
      foto("frente_inteira", "Peça inteira de frente", "A peça inteira, esticada numa superfície lisa, de frente.", "peca-inteira", ["Mostre a peça toda, sem cortar mangas ou barra."]),
      foto("logo_bordado", "Logo bordado", "O jogador de polo de perto, ocupando quase toda a foto.", "logo", ["Dá para ver cada ponto do bordado."]),
      foto("etiqueta_pescoco", "Etiqueta do pescoço", "A etiqueta principal, de frente, com as letras legíveis.", "etiqueta"),
      foto("etiqueta_lavagem", "Etiqueta de lavagem", "A etiqueta interna da lateral, todas as faces.", "etiqueta-lavagem", ["Se tiver várias folhas, tire uma foto mostrando cada face."]),
      foto("botoes", "Botões da gola", "A carcela com os botões, de perto.", "botoes", [], false),
    ],
    pontos: [
      { id: "RL-01", ponto: "Bordado do logo", critico: true, foto: "logo_bordado" },
      { id: "RL-02", ponto: "Etiqueta do pescoço", critico: true, foto: "etiqueta_pescoco" },
      { id: "RL-03", ponto: "Etiqueta de lavagem", critico: true, foto: "etiqueta_lavagem" },
      { id: "RL-04", ponto: "Acabamento geral e costuras", critico: false, foto: "frente_inteira" },
      { id: "RL-05", ponto: "Botões", critico: false, foto: "botoes" },
    ],
    variacoesLegitimas: ["Modelos de etiqueta mudam conforme o ano e a linha."],
    defeitosDeReplica: [],
    checklistPronto: false,
    versaoChecklist: "rascunho-2026-12-04",
  },
  {
    slug: "all-saints",
    nome: "All Saints",
    descricao: "Jaquetas de couro, camisetas e malhas.",
    tiposDePeca: ["Jaqueta de couro", "Camiseta", "Camisa", "Suéter"],
    fotos: [
      foto("frente_inteira", "Peça inteira de frente", "A peça inteira, esticada ou num cabide, de frente.", "peca-inteira"),
      foto("etiqueta_pescoco", "Etiqueta do pescoço", "A etiqueta principal, de frente, com as letras legíveis.", "etiqueta"),
      foto("etiqueta_lavagem", "Etiqueta de lavagem", "A etiqueta interna, todas as faces.", "etiqueta-lavagem"),
      foto("ferragens", "Zíper, botões e rebites", "O puxador do zíper ou os botões, de perto, mostrando a gravação.", "ferragem", ["Incline um pouco o celular para a gravação aparecer sem reflexo."]),
      foto("costura_interna", "Forro e costura interna", "O avesso da peça perto da etiqueta de lavagem.", "costura", [], false),
    ],
    pontos: [
      { id: "AS-01", ponto: "Etiqueta do pescoço", critico: true, foto: "etiqueta_pescoco" },
      { id: "AS-02", ponto: "Etiqueta de lavagem", critico: true, foto: "etiqueta_lavagem" },
      { id: "AS-03", ponto: "Gravação de zíper e botões", critico: true, foto: "ferragens" },
      { id: "AS-04", ponto: "Acabamento geral", critico: false, foto: "frente_inteira" },
      { id: "AS-05", ponto: "Forro e costuras internas", critico: false, foto: "costura_interna" },
    ],
    variacoesLegitimas: [],
    defeitosDeReplica: [],
    checklistPronto: false,
    versaoChecklist: "rascunho-2026-12-04",
  },
  {
    slug: "birkenstock",
    nome: "Birkenstock",
    descricao: "Sandálias e babuches.",
    tiposDePeca: ["Sandália", "Babuche (Boston)"],
    fotos: [
      foto("par_de_cima", "Par visto de cima", "Os dois pés lado a lado, vistos de cima.", "par-de-cima"),
      foto("palmilha", "Gravação da palmilha", "O logo e o tamanho gravados na palmilha, de perto.", "palmilha", ["Luz de lado ajuda a gravação aparecer."]),
      foto("fivela", "Fivela", "A fivela de perto, mostrando a gravação.", "fivela"),
      foto("sola", "Sola", "A sola inteira, de baixo.", "sola"),
      foto("lateral", "Lateral", "A lateral do calçado, mostrando as camadas da base.", "lateral", [], false),
    ],
    pontos: [
      { id: "BK-01", ponto: "Gravação da palmilha", critico: true, foto: "palmilha" },
      { id: "BK-02", ponto: "Gravação da fivela", critico: true, foto: "fivela" },
      { id: "BK-03", ponto: "Desenho e logo da sola", critico: true, foto: "sola" },
      { id: "BK-04", ponto: "Formato geral", critico: false, foto: "par_de_cima" },
      { id: "BK-05", ponto: "Camadas da base", critico: false, foto: "lateral" },
    ],
    variacoesLegitimas: [],
    defeitosDeReplica: [],
    checklistPronto: false,
    versaoChecklist: "rascunho-2026-12-04",
  },
  {
    slug: "sundek",
    nome: "Sundek",
    descricao: "Bermudas de praia.",
    tiposDePeca: ["Bermuda de praia"],
    fotos: [
      foto("frente_inteira", "Peça inteira de frente", "A bermuda inteira, esticada, de frente.", "peca-inteira"),
      foto("logo", "Logo", "O logo de perto, ocupando quase toda a foto.", "logo"),
      foto("etiqueta_interna", "Etiqueta interna", "A etiqueta principal, de frente, com as letras legíveis.", "etiqueta"),
      foto("etiqueta_lavagem", "Etiqueta de lavagem", "A etiqueta de lavagem, todas as faces.", "etiqueta-lavagem"),
      foto("cordao", "Cordão e ilhoses", "O cordão da cintura e os ilhoses, de perto.", "cordao", [], false),
    ],
    pontos: [
      { id: "SD-01", ponto: "Logo", critico: true, foto: "logo" },
      { id: "SD-02", ponto: "Etiqueta interna", critico: true, foto: "etiqueta_interna" },
      { id: "SD-03", ponto: "Etiqueta de lavagem", critico: true, foto: "etiqueta_lavagem" },
      { id: "SD-04", ponto: "Acabamento geral", critico: false, foto: "frente_inteira" },
      { id: "SD-05", ponto: "Cordão e ilhoses", critico: false, foto: "cordao" },
    ],
    variacoesLegitimas: [],
    defeitosDeReplica: [],
    checklistPronto: false,
    versaoChecklist: "rascunho-2026-12-04",
  },
  {
    slug: "vilebrequin",
    nome: "Vilebrequin",
    descricao: "Shorts de banho.",
    tiposDePeca: ["Short de banho"],
    fotos: [
      foto("frente_inteira", "Peça inteira de frente", "O short inteiro, esticado, de frente.", "peca-inteira"),
      foto("etiqueta_interna", "Etiqueta interna", "A etiqueta principal, de frente, com as letras legíveis.", "etiqueta"),
      foto("etiqueta_lavagem", "Etiqueta de lavagem", "A etiqueta de lavagem, todas as faces.", "etiqueta-lavagem"),
      foto("bolso_traseiro", "Bolso de trás", "O bolso de trás de perto, com o fecho e o ilhós.", "bolso"),
      foto("cordao", "Cordão e ponteiras", "O cordão da cintura e as ponteiras, de perto.", "cordao", [], false),
    ],
    pontos: [
      { id: "VB-01", ponto: "Etiqueta interna", critico: true, foto: "etiqueta_interna" },
      { id: "VB-02", ponto: "Etiqueta de lavagem", critico: true, foto: "etiqueta_lavagem" },
      { id: "VB-03", ponto: "Bolso de trás", critico: true, foto: "bolso_traseiro" },
      { id: "VB-04", ponto: "Estampa e acabamento", critico: false, foto: "frente_inteira" },
      { id: "VB-05", ponto: "Cordão e ponteiras", critico: false, foto: "cordao" },
    ],
    variacoesLegitimas: [],
    defeitosDeReplica: [],
    checklistPronto: false,
    versaoChecklist: "rascunho-2026-12-04",
  },
];

export function buscarMarca(slug: string): Marca | undefined {
  return MARCAS.find((m) => m.slug === slug);
}

/** Monta o bloco de checklist no formato de fidele/prompt-autenticador.md. */
export function checklistTexto(marca: Marca): string {
  const linhas: string[] = [];
  linhas.push(`MARCA: ${marca.nome}`);
  linhas.push(`TIPOS DE PEÇA COBERTOS: ${marca.tiposDePeca.join(", ")}`);
  linhas.push("");
  linhas.push("FOTOS OBRIGATÓRIAS:");
  marca.fotos
    .filter((f) => f.obrigatoria)
    .forEach((f) => linhas.push(`- ${f.id}: ${f.instrucao}`));
  const opcionais = marca.fotos.filter((f) => !f.obrigatoria);
  if (opcionais.length) {
    linhas.push("");
    linhas.push("FOTOS OPCIONAIS:");
    opcionais.forEach((f) => linhas.push(`- ${f.id}: ${f.instrucao}`));
  }
  linhas.push("");
  linhas.push("PONTOS DE VERIFICAÇÃO:");
  marca.pontos.forEach((p) => {
    linhas.push(`[${p.id}] ${p.critico ? "CRÍTICO" : "SECUNDÁRIO"} | foto: ${p.foto} | ${p.ponto}`);
    linhas.push(`  Original: ${p.original ?? "(a preencher)"}`);
    linhas.push(`  Réplica típica: ${p.replicaTipica ?? "(a preencher)"}`);
  });
  if (marca.variacoesLegitimas.length) {
    linhas.push("");
    linhas.push("VARIAÇÕES LEGÍTIMAS (não são sinal de falsificação):");
    marca.variacoesLegitimas.forEach((v) => linhas.push(`- ${v}`));
  }
  if (marca.defeitosDeReplica.length) {
    linhas.push("");
    linhas.push("DEFEITOS QUE INDICAM RÉPLICA COM CERTEZA:");
    marca.defeitosDeReplica.forEach((d) => linhas.push(`- ${d}`));
  }
  return linhas.join("\n");
}
