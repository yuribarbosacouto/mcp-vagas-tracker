# MCP Vagas Tracker

Servidor [MCP (Model Context Protocol)](https://modelcontextprotocol.io) em Node.js para acompanhar candidaturas a vagas a partir de um assistente de IA (Claude, por exemplo). Projeto de estudo, **sem dependências externas**: o protocolo JSON-RPC sobre stdio é implementado diretamente, para deixar visível como cliente e servidor MCP conversam.

## Ferramentas expostas

| Ferramenta | O que faz |
| --- | --- |
| `listar_vagas` | Lista candidaturas com filtros opcionais por `modalidade`, `area` e `status` (ignora acentos e caixa) |
| `vagas_com_prazo_proximo` | Candidaturas abertas com prazo vencendo nos próximos N dias, ordenadas por urgência |
| `resumo_candidaturas` | Totais agrupados por status, modalidade e área |

Os dados em `src/vagas.js` são fictícios, só para demonstração. Em uso real, viriam de um arquivo ou banco de dados.

## Como rodar

Requer Node.js 18 ou superior.

```bash
npm test   # testes automatizados (node:test)
npm start  # sobe o servidor MCP no stdio
```

Exemplo de conversa com o servidor (uma mensagem JSON-RPC por linha):

```json
{"jsonrpc":"2.0","id":1,"method":"initialize"}
{"jsonrpc":"2.0","id":2,"method":"tools/list"}
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"vagas_com_prazo_proximo","arguments":{"dias":14}}}
```

## Estrutura

```
src/
  server.js  # transporte stdio + JSON-RPC (initialize, tools/list, tools/call)
  tools.js   # definição das ferramentas (tools/list) e despacho (tools/call)
  vagas.js   # regras de negócio puras: filtros, prazos e resumo
test/
  vagas.test.js
```

## O que aprendi construindo

- MCP é JSON-RPC 2.0 com um handshake (`initialize`) e descoberta de ferramentas (`tools/list`) antes de qualquer chamada (`tools/call`).
- Separar regra de negócio pura (`vagas.js`) do transporte (`server.js`) deixa tudo testável sem subir o servidor.
- Normalizar texto (acentos/caixa) importa quando quem chama a ferramenta é um modelo de linguagem, que nem sempre escreve "híbrido" do mesmo jeito.

## Próximos passos

- Persistir candidaturas em arquivo JSON e adicionar ferramenta de cadastro.
- Migrar para o SDK oficial `@modelcontextprotocol/sdk` e comparar com a implementação manual.
- Publicar como pacote e conectar em um cliente MCP real.
