---
phase: 04-mcp-server-management
verified: 2026-07-21T01:15:00Z
status: human_needed
score: 5/5
overrides_applied: 0
human_verification:
  - test: "Navegar para /mcp diretamente (sem visitar o dashboard antes) e confirmar que 5 cards renderizam"
    expected: "5 cards de servidor aparecem sem precisar visitar /dashboard primeiro — prova que o seeding no platform layout funciona"
    why_human: "Comportamento de seeding no Zustand depende de ordem de montagem dos componentes; jsdom não simula navegação real entre rotas"
  - test: "Verificar que o badge Connecting pulsa na página /mcp"
    expected: "O badge 'Connecting' do Postgres MCP exibe animação animate-pulse visível"
    why_human: "CSS animation não é observável em jsdom; requer browser real"
  - test: "Abrir dialog Add Server a partir do header de /mcp; submeter formulário vazio"
    expected: "Erros inline 'Server name is required' e 'Endpoint or command is required' aparecem sem fechar o dialog"
    why_human: "Interação de clique em backdrop e validação visual de erros inline requer browser real"
  - test: "Adicionar um servidor válido via Add Server dialog e confirmar aparição imediata no grid"
    expected: "Novo card com badge 'Connecting' pulsante aparece no grid sem reload; toast 'Server added and connecting' é exibido"
    why_human: "Toast notification (Sonner) e animação do badge requerem browser real"
  - test: "Em /mcp/[id], abrir Connect to Agent dialog e verificar dimming de agentes já conectados"
    expected: "GitHub MCP já tem Code Reviewer conectado — o Code Reviewer deve aparecer com opacity-50 e ícone de check; outros agentes selecionáveis"
    why_human: "Estilo CSS condicional e estado de seleção single-select requerem verificação visual"
  - test: "Conectar um agente novo ao servidor GitHub MCP e confirmar que aparece na lista Connected Agents"
    expected: "Após Connect: toast 'Server connected to {agente}' exibido; agente aparece na seção Connected Agents da página de detalhe"
    why_human: "Fluxo completo de interação cross-store requer verificação em browser real"
  - test: "Navegar para /mcp/id-que-nao-existe e confirmar redirect"
    expected: "Redireciona silenciosamente para /mcp sem crash ou flash de 'not found'"
    why_human: "Comportamento de redirect no useEffect após hidratação do Zustand não é simulável de forma confiável em jsdom"
  - test: "Abrir o editor do agente Code Reviewer e verificar a seção Connected MCP Servers"
    expected: "Seção exibe GitHub MCP com badge de status e link 'View details' para /mcp/[id]; nenhum botão de conectar/desconectar visível"
    why_human: "Verificação visual do layout e funcionalidade do link requerem browser real"
---

# Fase 4: MCP Server Management — Relatório de Verificacao

**Objetivo da Fase:** Dev pode navegar o catalogo de servidores MCP, inspecionar schemas de ferramentas, adicionar servidor customizado e conectar um servidor a um agente.
**Verificado:** 2026-07-21T01:15:00Z
**Status:** human_needed
**Re-verificacao:** Nao — verificacao inicial

## Conquista do Objetivo

### Truths Observaveis

| # | Truth | Status | Evidencia |
|---|-------|--------|-----------|
| 1 | Dev ve todos os servidores MCP disponiveis com badge de status (Connected/Error/Offline/Connecting) | VERIFIED | `McpCatalog` le `useMcpStore.servers` via selector; `McpCard` renderiza `McpStatusBadge`; `mockMcpServers` tem mix D-02 exato (2 connected, 1 error, 1 offline, 1 connecting); `MockDataBootstrap` montado no platform layout semeia em qualquer rota; 11 testes cobrem o catalogo |
| 2 | Dev pode inspecionar as ferramentas de qualquer servidor em tabela formatada com nome, descricao e lista de parametros | VERIFIED | `ToolsTable` + `ToolRow` com expansao por `useState` local renderiza colunas Name/Description/Params; sub-row `colSpan={3}` mostra `name: type` com badge `required` em laranja; empty state "No tools discovered yet"; 5 testes cobrem expansao/colapso/required/empty |
| 3 | Dev pode adicionar servidor MCP customizado informando nome, URL/comando e descricao — aparece imediatamente no catalogo | VERIFIED | `AddServerDialog` valida name/endpoint com erros inline; chama `addServer` com `status: 'connecting'`, `tools: []`, `connectedAgents: []`; integrado no header e empty state do `McpCatalog`; `toast.success('Server added and connecting')`; 8 testes cobrem validacao e submissao |
| 4 | Dev conecta servidor a agente via modal picker; conexao aparece na pagina de detalhe | VERIFIED | `ConnectAgentDialog` le `useAgentStore.agents` (cross-store), chama `connectAgentToServer(serverId, agentId)`; agentes ja conectados renderizados com `opacity-50 cursor-not-allowed disabled`; guard de dedup no store (`!s.connectedAgents.includes(agentId)`); 7 testes cobrem selecao, Connect, dedup e dimming |
| 5 | Pagina de detalhe lista todos os agentes conectados ao servidor | VERIFIED | `McpDetail` mapeia `server.connectedAgents` para nomes via `useAgentStore`; empty state "No agents connected"; editor de agentes exibe secao read-only "Connected MCP Servers" via cross-store read com `useMemo`; 7 testes cobrem McpDetail, 6 testes cobrem secao MCP no editor |

**Score:** 5/5 truths verificadas

### Artefatos Obrigatorios

| Artefato | Esperado | Status | Detalhes |
|----------|----------|--------|----------|
| `src/types/mcp.ts` | McpServer, McpTool, McpToolParameter, McpStatus, McpServerType | VERIFIED | 29 linhas; exporta todos os tipos; sem "use client" |
| `src/lib/mock/mcp-servers.ts` | 5 servidores: 2 connected, 1 error, 1 offline, 1 connecting | VERIFIED | 175 linhas; MOCK_MCP_IDS + mockMcpServers com mix D-02 exato; Postgres tools: [] (D-08) |
| `src/stores/use-mcp-store.ts` | setServers, addServer, connectAgentToServer, persist | VERIFIED | 43 linhas; dedup guard inline; persist `ntools-mcp-store`; sem "use client" |
| `src/components/mcp/mcp-status-badge.tsx` | McpStatusBadge + mcpStatusConfig com animate-pulse | VERIFIED | 53 linhas; `satisfies Record<McpStatus>`; runtime guard; animate-pulse no span para 'connecting' |
| `src/components/ui/dialog.tsx` | Dialog primitivos @base-ui/react/dialog | VERIFIED | 4062 bytes; instalado via CLI shadcn |
| `src/__tests__/use-mcp-store.test.ts` | 9 testes store (MCP-01/02/04) | VERIFIED | 9 testes, todos passando |
| `src/components/mcp/mcp-card.tsx` | Card com Link /mcp/[id], McpStatusBadge, tool count | VERIFIED | 37 linhas; Link href="/mcp/${server.id}"; McpStatusBadge; {n} tools |
| `src/components/mcp/mcp-catalog.tsx` | Grid com busca, 2 empty states, AddServerDialog | VERIFIED | 68 linhas; grid-cols-1/sm:grid-cols-2/xl:grid-cols-3; busca case-insensitive; copy exato do UI-SPEC |
| `src/components/mcp/add-server-dialog.tsx` | Dialog com form validado, addServer, toast | VERIFIED | 177 linhas; validacao inline; status 'connecting'; render prop Base UI (nao asChild) |
| `src/app/(platform)/mcp/page.tsx` | Server Component renderizando McpCatalog | VERIFIED | 11 linhas; sem "use client"; renderiza McpCatalog em px-8 py-8 |
| `src/__tests__/mcp-catalog.test.tsx` | 11 testes TDD catalogo | VERIFIED | 11 testes passando |
| `src/__tests__/add-server-dialog.test.tsx` | 8 testes TDD dialog | VERIFIED | 8 testes passando |
| `src/components/ui/table.tsx` | Primitivos Table shadcn (semantic HTML) | VERIFIED | Exporta Table, TableHeader, TableBody, TableRow, TableHead, TableCell |
| `src/components/ui/avatar-square.tsx` | AvatarSquare extraido de agent-card | VERIFIED | 790 bytes; aceita className opcional; agent-card.tsx importa deste modulo |
| `src/components/mcp/tools-table.tsx` | ToolsTable expansivel com parametros | VERIFIED | 103 linhas; useState local por ToolRow; colSpan={3}; rotate-180; 'No tools discovered yet' |
| `src/components/mcp/connect-agent-dialog.tsx` | ConnectAgentDialog cross-store com dimming | VERIFIED | 124 linhas; opacity-50 cursor-not-allowed disabled; connectAgentToServer; useAgentStore |
| `src/components/mcp/mcp-detail.tsx` | 3 secoes + hydration guard + redirect | VERIFIED | 117 linhas; ToolsTable + ConnectAgentDialog + 'Connected Agents'; _hasHydrated; router.replace('/mcp') |
| `src/app/(platform)/mcp/[id]/page.tsx` | Server Component dinamico com await params | VERIFIED | 13 linhas; async; await params; McpDetail |
| `src/__tests__/tools-table.test.tsx` | 5 testes ToolsTable | VERIFIED | 5 testes passando |
| `src/__tests__/connect-agent-dialog.test.tsx` | 7 testes ConnectAgentDialog | VERIFIED | 7 testes passando |
| `src/__tests__/mcp-detail.test.tsx` | 7 testes McpDetail | VERIFIED | 7 testes passando |
| `src/components/editor/agent-editor-client.tsx` | Secao Connected MCP Servers read-only | VERIFIED | Contem 'Connected MCP Servers', 'No MCP servers connected.', 'View details', useMcpStore, useMemo com [isCreateMode, mcpServers, agentId] |
| `src/__tests__/agent-editor-mcp.test.tsx` | 6 testes secao MCP editor | VERIFIED | 6 testes passando |

### Verificacao de Wiring (Key Links)

| De | Para | Via | Status | Detalhes |
|----|------|-----|--------|----------|
| `src/app/(platform)/layout.tsx` | `MockDataBootstrap` | Import e render acima de {children} | WIRED | `import { MockDataBootstrap }` confirmado na linha 8; renderizado dentro de SidebarInset |
| `MockDataBootstrap` | `useMcpStore.setServers` | useEffect com guard `servers.length === 0` | WIRED | `setServers(mockMcpServers)` com guard confirmado; dois useEffects independentes |
| `McpCatalog` | `useMcpStore.servers` | `useMcpStore((s) => s.servers)` | WIRED | Selector direto; filtragem local em `useState` search |
| `AddServerDialog` | `useMcpStore.addServer` | handler `handleSubmit` | WIRED | `addServer({...})` chamado apos validacao com status 'connecting' |
| `McpCard` | `/mcp/[id]` | `href={\`/mcp/${server.id}\`}` em Link | WIRED | Confirmado na linha 16 do mcp-card.tsx |
| `McpDetail` | `useMcpStore.servers.find` | selector com `_hasHydrated` guard | WIRED | `servers.find((srv) => srv.id === serverId)` + `_hasHydrated` verificado |
| `ConnectAgentDialog` | `useAgentStore.agents` | cross-store read unidirecional | WIRED | `useAgentStore((s) => s.agents)` na linha 40 |
| `McpDetail` | `ToolsTable` | `<ToolsTable tools={server.tools} />` | WIRED | Linha 88 do mcp-detail.tsx |
| `AgentEditorClient` | `useMcpStore.servers` | `useMcpStore((s) => s.servers)` + `useMemo` filter | WIRED | Linhas 64-71; useMemo com deps [isCreateMode, mcpServers, agentId] |
| `AgentEditorClient` | `/mcp/[id]` | Link com `href={\`/mcp/${server.id}\`}` | WIRED | Linha 397; 'View details' |

### Rastreamento de Fluxo de Dados (Level 4)

| Artefato | Variavel de Dados | Fonte | Produz Dados Reais | Status |
|----------|-------------------|----|-------------------|--------|
| `McpCatalog` | `servers` | `useMcpStore.servers` semeado por `MockDataBootstrap` via `mockMcpServers` (5 servidores concretos) | Sim | FLOWING |
| `McpDetail` | `server` | `useMcpStore.servers.find` — mesmos dados do catalogo | Sim | FLOWING |
| `McpDetail / Connected Agents` | `agents` | `useAgentStore.agents` — dados reais do store semeado | Sim | FLOWING |
| `AgentEditorClient / Connected MCP Servers` | `connectedServers` | `useMcpStore.servers` filtrado por `agentId` via useMemo | Sim — GitHub MCP tem `connectedAgents: [MOCK_AGENT_IDS.CODE_REVIEWER]` no seed | FLOWING |

### Verificacoes de Comportamento (Spot-Checks)

| Comportamento | Comando | Resultado | Status |
|---------------|---------|-----------|--------|
| Store test suite (MCP-01/02/04) | `npm test -- src/__tests__/use-mcp-store.test.ts` | 9/9 passando | PASS |
| Catalog test suite (MCP-01/02) | `npm test -- src/__tests__/mcp-catalog.test.tsx` | 11/11 passando | PASS |
| Add Server dialog (MCP-02) | `npm test -- src/__tests__/add-server-dialog.test.tsx` | 8/8 passando | PASS |
| Tools table (MCP-03) | `npm test -- src/__tests__/tools-table.test.tsx` | 5/5 passando | PASS |
| Connect Agent dialog (MCP-04) | `npm test -- src/__tests__/connect-agent-dialog.test.tsx` | 7/7 passando | PASS |
| Detail page — connected agents (MCP-05) | `npm test -- src/__tests__/mcp-detail.test.tsx` | 7/7 passando | PASS |
| Editor MCP section (MCP-05) | `npm test -- src/__tests__/agent-editor-mcp.test.tsx` | 6/6 passando | PASS |
| Suite completa | `npm test` | 195/195 passando | PASS |

### Cobertura de Requirements

| Requirement | Plano | Descricao | Status | Evidencia |
|-------------|-------|-----------|--------|-----------|
| MCP-01 | 04-01, 04-02 | Dev ve catalogo com badge de status | SATISFIED | McpCatalog + McpStatusBadge + 11 testes |
| MCP-02 | 04-01, 04-02 | Dev adiciona servidor customizado | SATISFIED | AddServerDialog + addServer + 8 testes |
| MCP-03 | 04-03 | Dev inspeciona ferramentas (tabela formatada) | SATISFIED | ToolsTable expansivel + 5 testes |
| MCP-04 | 04-01, 04-03 | Dev conecta servidor a agente via modal | SATISFIED | ConnectAgentDialog + connectAgentToServer dedup + 7 testes |
| MCP-05 | 04-03, 04-04 | Dev ve agentes conectados na pagina de detalhe | SATISFIED | McpDetail secao Connected Agents + editor read-only + 13 testes |

Nota: REQUIREMENTS.md mostra MCP-01, MCP-02 e MCP-04 como "In Progress" — o arquivo nao foi atualizado apos conclusao dos planos 02 e 03. O codigo esta completamente implementado.

### Anti-Padroes Encontrados

| Arquivo | Linha | Padrao | Severidade | Impacto |
|---------|-------|--------|-----------|---------|
| `mcp-detail.tsx` | 45 | `return null` (guard de redirect) | Info | Intencional — aguarda redirect apos `router.replace('/mcp')`; nao e stub |
| `mcp-detail.tsx` | 100 | `return null` dentro de `.map` | Info | Intencional — agente pode ter sido removido do store; nao renderiza linha orphan |

Nenhum marcador de divida tecnica (TBD/FIXME/XXX) encontrado nos arquivos modificados nesta fase.
Nenhum retorno de stub detectado — todos os `return null` sao guards de hidratacao/redirect com comportamento documentado.

### Verificacao Humana Necessaria

#### 1. Seeding em navegacao direta para /mcp

**Teste:** Abrir /mcp no browser sem ter visitado /dashboard ou qualquer outra rota da plataforma antes (aba nova, sessao limpa de localStorage)
**Esperado:** 5 cards de servidor MCP aparecem imediatamente — GitHub, Slack, Notion, Linear, Postgres
**Por que humano:** Comportamento de seeding no Zustand no boot de rota direta depende de ordem de montagem; jsdom nao simula server-side rendering do Next.js nem hidratacao de localStorage real

#### 2. Animacao pulsante do badge Connecting

**Teste:** Visualizar o card do Postgres MCP na pagina /mcp
**Esperado:** Badge "Connecting" exibe animacao pulse visivelmente diferente dos outros badges estaticos
**Por que humano:** CSS animation `animate-pulse` nao e observavel em jsdom

#### 3. Add Server dialog — erros de validacao e adicao imediata

**Teste:** Abrir dialog via "+ Add Server" > submeter formulario vazio > confirmar erros > preencher campos validos > submeter
**Esperado:** Erros inline aparecem sob campos obrigatorios sem fechar o dialog; apos submit valido, novo card com badge Connecting pulsante aparece no grid; toast "Server added and connecting"
**Por que humano:** Interacao com portal do Dialog (fora do container React Testing Library), animacao do badge e toast requerem browser real

#### 4. Connect to Agent — dimming e conexao

**Teste:** Acessar /mcp/mcp-0000-0000-0000-000000000001 (GitHub MCP) > Connect to Agent
**Esperado:** Code Reviewer aparece com opacity reduzida e icone de check (ja conectado); outros agentes selecionaveis; apos selecionar e clicar Connect, agente aparece na secao Connected Agents; toast "Server connected to {nome}"
**Por que humano:** Estilo CSS condicional de dimming, estado de selecao single-select e fluxo completo de cross-store write requerem browser real

#### 5. Redirect de ID invalido

**Teste:** Navegar para /mcp/id-inexistente
**Esperado:** Skeleton breve e redirect silencioso para /mcp sem crash ou mensagem de erro visivel
**Por que humano:** Comportamento de `router.replace` em `useEffect` apos hidratacao do Zustand nao e simulavel de forma confiavel em jsdom

#### 6. Secao Connected MCP Servers no editor de agentes

**Teste:** Acessar editor do agente Code Reviewer (/agents/[id-code-reviewer]/edit)
**Esperado:** Secao "Connected MCP Servers" exibe GitHub MCP com badge de status e link "View details"; link navega para /mcp/[id]; nenhum botao de conectar/desconectar visivel
**Por que humano:** Navegacao pelo link e verificacao visual de ausencia de controles write requerem browser real

### Resumo de Gaps

Nenhum gap bloqueante identificado. Todos os 5 criterios de sucesso tem evidencia de codigo e cobertura de testes automatizados. Os 8 itens de verificacao humana cobrem comportamentos visuais (animacao CSS, toast), interacoes de dialog com portal e fluxos de navegacao que nao sao simulaveis de forma confiavel em jsdom.

---

_Verificado: 2026-07-21T01:15:00Z_
_Verificador: Claude (gsd-verifier)_
