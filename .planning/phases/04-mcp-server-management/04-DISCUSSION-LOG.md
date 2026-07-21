# Phase 4: MCP Server Management — Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-20
**Phase:** 4-MCP Server Management
**Areas discussed:** Catálogo, Detalhe do servidor, Adicionar servidor, Conexão servidor ↔ agente

---

## Catálogo (/mcp)

### Layout da lista de servidores

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Tabela | Colunas Name, Endpoint, Status, Tools, Actions — denso e fácil de escanear | |
| **Grid de cards** | Reutiliza padrão de agents-list — visual consistente | ✓ |
| Lista + painel lateral (split) | Lista à esquerda, detalhe à direita com react-resizable-panels | |

**Escolha:** Grid de cards

---

### Conteúdo do card

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| **Nome + status badge + contagem de tools** | Mínimo essencial — endpoint fica no detalhe | ✓ |
| Nome + endpoint + status + tools + agentes conectados | Mais denso, tudo visível sem entrar no detalhe | |
| Nome + status badge + endpoint truncado | Foco no endpoint como identificador técnico | |

**Escolha:** Nome + status badge + contagem de tools

---

### Distribuição dos status mockados

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| **Mix representativo** | 2 Connected, 1 Error, 1 Offline, 1 Connecting — todos os badges visíveis | ✓ |
| Maioria Connected | 4 Connected, 1 Error — simula produção saudável | |
| Você decide | Qualquer distribuição visualmente adequada | |

**Escolha:** Mix representativo

---

## Detalhe do servidor (/mcp/[id])

### Como acessar o detalhe

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| **Rota dedicada /mcp/[id]** | URL compartilhável, espaço generoso para tools + agentes | ✓ |
| Drawer/Sheet lateral | Sem mudar de URL — mais rápido para comparar servidores | |
| Modal | Dialog centralizado — mais simples, espaço limitado | |

**Escolha:** Rota dedicada /mcp/[id]

---

### Conteúdo da página de detalhe

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| **Tools table + Agentes conectados + Info do servidor** | Cobre MCP-02 e MCP-05 completamente | ✓ |
| Apenas tools table | Foco na inspeção técnica | |
| Tabs: Tools / Agentes / Config | Mais organizado para servidores com muitas tools | |

**Escolha:** Tools table + Agentes conectados + Info do servidor (todas na mesma página, sem tabs)

---

### Exibição de parâmetros das tools

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| **Linha expansível** | Clicar na linha expande sub-linha com parâmetros — padrão do MCP Inspector | ✓ |
| Coluna 'Parameters' com texto resumido | Mais simples, menos espaço | |

**Escolha:** Linha expansível

---

## Adicionar servidor customizado

### Padrão de interação

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| **Dialog modal na /mcp** | Botão "Add Server" → Dialog — sem navegação extra | ✓ |
| Rota /mcp/new | Página dedicada igual a /agents/new — mais espaço, mais cliques | |

**Escolha:** Dialog modal na /mcp

---

### Campos do formulário

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Nome + Endpoint + Descrição | Mínimo viável | |
| **Nome + Endpoint + Descrição + Type (HTTP vs STDIO)** | Discrimina transporte — correto tecnicamente | ✓ |

**Escolha:** Nome + Endpoint + Descrição + Type (HTTP vs STDIO)

---

### Estado inicial após criação

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| **Status 'Connecting', tools vazia** | Simula descoberta assíncrona — expectativa realista | ✓ |
| Status 'Connected', tools mockadas aleatórias | Experiência imediata mais satisfatória | |

**Escolha:** Status 'Connecting', tools vazia

---

## Conexão servidor ↔ agente

### Onde armazenar a relação

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| **connectedAgents[] no MCP store** | Cada servidor tem array de agentIds — leitura direta na página de detalhe | ✓ |
| mcpServers[] no agent store | Cada agente tem array de serverIds — melhor para o editor | |
| Store de conexões separado | Mais flexível, mais complexo | |

**Escolha:** connectedAgents[] no MCP store

---

### Seção MCP no editor de agente

| Opção | Descrição | Selecionado |
|-------|-----------|-------------|
| Não (só gerenciar pelo detalhe do servidor) | Editor de agente fica inalterado | |
| **Sim, seção read-only com link** | Lista servidores conectados com badge + link "Ver detalhes" | ✓ |

**Escolha:** Sim — seção "Connected MCP Servers" read-only no editor (não permite conectar/desconectar)

---

## Deferred Ideas

- **Desconectar pelo editor**: possibilidade levantada e decidida como fora de escopo — desconexão fica em /mcp/[id]
- **Tools geradas automaticamente para servidor novo**: decidido como tools vazia + Connecting
