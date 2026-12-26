import { VAGAS_EXEMPLO, listarVagas, vagasComPrazoProximo, resumoCandidaturas } from "./vagas.js";

// Definições das ferramentas expostas via MCP (tools/list).
export const TOOLS = [
  {
    name: "listar_vagas",
    description: "Lista candidaturas, com filtros opcionais por modalidade, área e status.",
    inputSchema: {
      type: "object",
      properties: {
        modalidade: { type: "string", description: "Ex.: remoto, híbrido, presencial" },
        area: { type: "string", description: "Ex.: tecnologia, dados, administrativo" },
        status: { type: "string", description: "Ex.: em análise, aguardando entrevista, encerrada" },
      },
    },
  },
  {
    name: "vagas_com_prazo_proximo",
    description: "Lista candidaturas abertas cujo prazo vence nos próximos N dias (padrão: 14).",
    inputSchema: {
      type: "object",
      properties: {
        dias: { type: "number", description: "Janela em dias a partir de hoje" },
      },
    },
  },
  {
    name: "resumo_candidaturas",
    description: "Retorna totais de candidaturas agrupados por status, modalidade e área.",
    inputSchema: { type: "object", properties: {} },
  },
];

const HANDLERS = {
  listar_vagas: (args) => listarVagas(VAGAS_EXEMPLO, args),
  vagas_com_prazo_proximo: (args) => vagasComPrazoProximo(VAGAS_EXEMPLO, args),
  resumo_candidaturas: () => resumoCandidaturas(VAGAS_EXEMPLO),
};

export function chamarFerramenta(nome, args = {}) {
  const handler = HANDLERS[nome];
  if (!handler) {
    throw new Error(`Ferramenta desconhecida: ${nome}`);
  }
  return handler(args ?? {});
}
