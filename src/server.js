#!/usr/bin/env node
// Servidor MCP mínimo sobre stdio (JSON-RPC 2.0, uma mensagem por linha).
// Implementa initialize, tools/list e tools/call sem dependências externas,
// para deixar o protocolo visível em vez de escondido atrás de um SDK.
import { createInterface } from "node:readline";
import { TOOLS, chamarFerramenta } from "./tools.js";

const PROTOCOL_VERSION = "2024-11-05";

function responder(id, result) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, result })}\n`);
}

function responderErro(id, code, message) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } })}\n`);
}

export function tratarMensagem(mensagem) {
  const { id, method, params } = mensagem;

  switch (method) {
    case "initialize":
      return {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: "mcp-vagas-tracker", version: "1.0.0" },
      };
    case "notifications/initialized":
      return null; // notificação: sem resposta
    case "tools/list":
      return { tools: TOOLS };
    case "tools/call": {
      const resultado = chamarFerramenta(params?.name, params?.arguments);
      return {
        content: [{ type: "text", text: JSON.stringify(resultado, null, 2) }],
      };
    }
    default:
      if (id === undefined) return null;
      throw Object.assign(new Error(`Método não suportado: ${method}`), { code: -32601 });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.stdout.on("error", () => process.exit(0)); // cliente fechou o pipe
  const rl = createInterface({ input: process.stdin });
  rl.on("line", (linha) => {
    if (!linha.trim()) return;
    let mensagem;
    try {
      mensagem = JSON.parse(linha);
    } catch {
      responderErro(null, -32700, "JSON inválido");
      return;
    }
    try {
      const resultado = tratarMensagem(mensagem);
      if (resultado !== null && mensagem.id !== undefined) responder(mensagem.id, resultado);
    } catch (erro) {
      responderErro(mensagem.id ?? null, erro.code ?? -32603, erro.message);
    }
  });
}
