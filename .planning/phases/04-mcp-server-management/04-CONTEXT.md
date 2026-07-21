# Phase 4: MCP Server Management — Context

**Gathered:** 2026-07-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Catálogo navegável de servidores MCP onde o dev pode: browsear servidores com status badges, inspecionar as tools de cada servidor, adicionar um servidor customizado via modal, e conectar um servidor a um agente via modal de seleção. A conexão é visível na página de detalhe do servidor e numa seção read-only do editor de agente.

</domain>

<decisions>
## Implementation Decisions

### Catálogo (/mcp)

- **D-01:** Layout em **grid de cards**, seguindo o padrão visual de `agents-list`. Cada card exibe: nome do servidor, status badge, contagem de tools.
- **D-02:** Dados mockados com **mix representativo de status**: 2 Connected, 1 Error, 1 Offline, 1 Connecting — garante que todos os badges apareçam na tela inicial.
- **D-03:** Botão **"Add Server"** no header da página /mcp abre um Dialog modal (não navega para rota nova).

### Detalhe do servidor (/mcp/[id])

- **D-04:** Rota dedicada `/mcp/[id]` — clicar no card navega para a página de detalhe. URL compartilhável.
- **D-05:** A página exibe três seções: **header com info do servidor** (nome, endpoint, type, status), **tabela de tools**, e **lista de agentes conectados**.
- **D-06:** Cada linha da tabela de tools é **expansível** — clicar expande uma sub-linha com a lista de parâmetros (nome, tipo, required). Padrão do MCP Inspector oficial.

### Adicionar servidor customizado

- **D-07:** Formulário no Dialog modal com campos: **Nome** (required), **Endpoint/Comando** (required), **Descrição** (optional), **Type** (HTTP vs STDIO — radio/select).
- **D-08:** Servidor recém-adicionado recebe status **"Connecting"** e lista de tools **vazia** — simula a fase de descoberta assíncrona.

### Conexão servidor ↔ agente

- **D-09:** Relação armazenada como **`connectedAgents: string[]`** (array de agentIds) no MCP store, dentro de cada servidor. O agent store não precisa saber de MCP.
- **D-10:** Fluxo de conexão: botão **"Connect to Agent"** na página `/mcp/[id]` → Dialog modal com lista de todos os agentes do store → selecionar agente → adiciona agentId ao `connectedAgents` do servidor.
- **D-11:** O editor de agente (/agents/edit) ganha uma **seção "Connected MCP Servers"** read-only: lista os nomes dos servidores conectados com badge de status e link "Ver detalhes" para `/mcp/[id]`. Não permite conectar/desconectar pelo editor.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap e Requisitos
- `.planning/ROADMAP.md` §Phase 4 — Goals, requirements (MCP-01/02/03/04/05), success criteria
- `.planning/PROJECT.md` — Constraints (stack, dark mode, dados mockados), key decisions

### Código existente a preservar/estender
- `src/stores/use-mcp-store.ts` — stub que será expandido com o estado completo
- `src/app/(platform)/mcp/page.tsx` — stub que será substituído
- `src/components/agents/agents-list.tsx` — padrão de grid de cards a replicar
- `src/components/editor/agent-editor-client.tsx` — receberá a seção de MCP (D-11)
- `src/lib/mock/` — diretório para os dados mock dos servidores MCP

### Fases anteriores (padrões a seguir)
- `.planning/phases/02-agent-editor/` — padrão do editor e store de agentes
- `.planning/phases/03-playground/03-CONTEXT.md` — constraints herdadas do projeto

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/agents/agents-list.tsx`: grid de cards com busca e filtro — replicar estrutura de layout para o catálogo MCP
- `react-resizable-panels` v3.0.6: instalado — disponível se necessário, mas não obrigatório para esta fase
- shadcn/ui `Dialog`: disponível para o modal "Add Server" e "Connect to Agent"
- shadcn/ui `Badge`: usado nos status badges dos agentes — reutilizar para status dos servidores
- shadcn/ui `Table`: disponível para a tabela de tools no detalhe
- `src/stores/use-agent-store.ts`: padrão de Zustand persist a replicar no MCP store
- `src/lib/mock/agents.ts`: padrão de mock data a seguir para os servidores MCP

### Established Patterns
- Mock data em `src/lib/mock/` como arrays de objetos TypeScript tipados
- Zustand com `persist` middleware e `_hasHydrated` flag para SSR safety
- Rotas dinâmicas em `src/app/(platform)/[slug]/[id]/page.tsx`
- Componentes client em `src/components/[feature]/` com `'use client'` explícito
- Dark mode: agora toggle (não mais forcedTheme) — usar `dark:` prefix normalmente

### Integration Points
- `/mcp/[id]` é rota nova que segue o padrão de `/agents/edit`
- `use-mcp-store` conecta ao `use-agent-store` apenas para leitura (listar agentes no modal de conexão)
- Editor de agente (`agent-editor-client.tsx`) receberá leitura do MCP store para exibir servidores conectados

</code_context>

<specifics>
## Specific Ideas

- O card do servidor MCP deve ter visual semelhante ao agent card — identidade visual consistente na plataforma
- A distinção HTTP vs STDIO no tipo do servidor é tecnicamente importante para devs MCP (decisão informada, não só estética)
- Status "Connecting" com badge animado (pulse) para diferenciar visualmente de estados estáticos
- Tabela de tools deve exibir o mesmo estilo de expansão do MCP Inspector oficial (referência mental do usuário)

</specifics>

<deferred>
## Deferred Ideas

- **Desconectar servidor pelo editor de agente**: mencionado como opção, decidido que o editor fica read-only para MCP; desconexão fica em /mcp/[id]
- **Mock de tools geradas automaticamente para servidor recém-adicionado**: decidido que começa com tools vazia + status Connecting

</deferred>

---

*Phase: 4-MCP Server Management*
*Context gathered: 2026-07-20*
