import { test } from "node:test";
import assert from "node:assert/strict";
import { VAGAS_EXEMPLO, listarVagas, vagasComPrazoProximo, resumoCandidaturas } from "../src/vagas.js";
import { chamarFerramenta } from "../src/tools.js";
import { tratarMensagem } from "../src/server.js";

test("listarVagas filtra por modalidade ignorando acento e caixa", () => {
  const resultado = listarVagas(VAGAS_EXEMPLO, { modalidade: "HIBRIDO" });
  assert.equal(resultado.length, 2);
  assert.ok(resultado.every((v) => v.modalidade === "híbrido"));
});

test("listarVagas combina filtros", () => {
  const resultado = listarVagas(VAGAS_EXEMPLO, { area: "tecnologia", status: "em análise" });
  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].empresa, "Empresa A");
});

test("vagasComPrazoProximo ordena por prazo e ignora encerradas", () => {
  const hoje = new Date("2027-01-15T12:00:00");
  const resultado = vagasComPrazoProximo(VAGAS_EXEMPLO, { dias: 14, hoje });
  assert.deepEqual(resultado.map((v) => v.id), [1, 2]);
  assert.equal(resultado[0].diasRestantes, 6);
});

test("resumoCandidaturas agrupa por status, modalidade e área", () => {
  const resumo = resumoCandidaturas(VAGAS_EXEMPLO);
  assert.equal(resumo.total, 4);
  assert.equal(resumo.porStatus["em análise"], 2);
  assert.equal(resumo.porModalidade.remoto, 1);
});

test("chamarFerramenta rejeita ferramenta desconhecida", () => {
  assert.throws(() => chamarFerramenta("nao_existe"), /Ferramenta desconhecida/);
});

test("servidor MCP responde initialize, tools/list e tools/call", () => {
  const init = tratarMensagem({ id: 1, method: "initialize" });
  assert.equal(init.serverInfo.name, "mcp-vagas-tracker");

  const lista = tratarMensagem({ id: 2, method: "tools/list" });
  assert.equal(lista.tools.length, 3);

  const chamada = tratarMensagem({
    id: 3,
    method: "tools/call",
    params: { name: "resumo_candidaturas", arguments: {} },
  });
  const conteudo = JSON.parse(chamada.content[0].text);
  assert.equal(conteudo.total, 4);
});
