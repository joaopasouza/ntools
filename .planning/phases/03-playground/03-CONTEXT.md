---
phase: 03-playground
created: 2026-07-19
status: ready
areas_discussed: 4
---

# Phase 3: Playground — Implementation Context

Decisões capturadas via discuss-phase. O planner e o researcher devem tratar tudo aqui como **locked** — nenhuma dessas escolhas precisa ser reavaliada.

---

## Área 1: Seleção de agente

### LOCKED: Entrada via URL param do editor

- O botão "Playground" fica no **header do editor**, ao lado do botão Publish.
- Navegação: `/playground?agentId=xxx` — o agentId é passado como query param.
- O playground lê o param, carrega o agente do store (`useAgentStore`).
- Header do playground exibe: **nome do agente + badge de modelo** (ex: `gpt-4o`).

### LOCKED: Fallback para navegação direta via sidebar

- Se o usuário navegar direto para `/playground` (sem agentId no URL):
  - Exibe um **dropdown de seleção** de agente no topo do painel de chat.
  - Dropdown lista todos os agentes do store.
  - Após selecionar, comportamento idêntico ao fluxo com URL param.

---

## Área 2: Layout

### LOCKED: Split pane horizontal com react-resizable-panels

- **Painel esquerdo (60%):** Chat — mensagens + input.
- **Painel direito (40%):** Trace/Metrics — tabs com detalhes de execução.
- Usa `react-resizable-panels` (já instalado no projeto — v3.0.6).
- `autoSaveId="playground"` para persistir tamanho dos painéis no localStorage.

### LOCKED: Painel direito tem duas tabs

- **Tab "Trace":** lista de steps de execução (tool calls, thinking, results).
- **Tab "Metrics":** tokens e custo estimado por exchange de mensagem.

### LOCKED: Input fixo no bottom do painel de chat

- A área de mensagens faz scroll para cima.
- O input (textarea + botão enviar) é fixo no fundo do painel de chat.
- Auto-scroll para a última mensagem quando nova mensagem chega.

### LOCKED: Toggle para colapsar/expandir o painel de trace

- Botão no header do painel de trace colapsa o painel direito.
- Chat expande para 100% da largura quando trace está colapsado.
- Estado de colapso: controlado por `collapsed` prop do `react-resizable-panels` Panel.

---

## Área 3: Streaming simulado

### LOCKED: Character-by-character com cursor piscante

- Texto aparece caracter por caracter com delay de **~20ms por char**.
- Cursor `|` piscante no final do texto enquanto streaming está em andamento.
- Delay total de resposta: 1.5–3 s (satisfaz PLAY-01 "realistic latency").
- Implementação: `setInterval` limpado no `useEffect` cleanup.

### LOCKED: Pool de 4–6 respostas mockadas rotacionando

- Array de respostas mockadas em `src/lib/mock/playground-responses.ts`.
- Seleção em round-robin (índice incrementado a cada mensagem enviada).
- Cada resposta mockada inclui também os **steps de trace** associados (ver Área 4).

---

## Área 4: Trace — estrutura e reveal

### LOCKED: Reveal progressivo conforme streaming avança

- Os steps do trace aparecem **um a um** no painel direito à medida que o streaming ocorre.
- Cada resposta mockada tem steps com `revealAt` (% de progresso do streaming, ex: 0.3 = 30%).
- Quando o streaming atinge o threshold, o próximo step é adicionado ao painel.

### LOCKED: Step como card colapsável

Cada step do trace é um card com:
- **Header (sempre visível):** ícone de tipo + nome + latência (ex: `⚙ search_web • 234ms`)
- **Body (colapsável):** JSON de args (para tool_call) + resultado (para tool_result) ou texto (para llm_thinking)
- Estado inicial: header visível, body **colapsado por padrão**.

### LOCKED: Três tipos de step

| Tipo | Ícone | Descrição |
|------|-------|-----------|
| `tool_call` | ⚙ | Chamada de ferramenta MCP. Body: JSON de args. |
| `llm_thinking` | 🧠 | Raciocínio do modelo antes de decidir. Body: texto livre. |
| `tool_result` | ✅ | Resultado retornado pela ferramenta. Body: JSON de resultado. |

### LOCKED: Aba Metrics — por exchange de mensagem

Cada troca (mensagem do usuário → resposta do agente) exibe:
- `input_tokens`: tokens do prompt (mockado).
- `output_tokens`: tokens da resposta (mockado).
- `cost`: custo estimado em USD (mockado, ex: `$0.0012`).
- **Total acumulado** da sessão exibido no rodapé da aba.

---

## Constraints herdadas do projeto

- Stack: Next.js 15 + Tailwind 4 + shadcn/ui (base-nova) — não negociável.
- `@assistant-ui/react` **NÃO está instalado** — não usar; implementar chat UI com primitivos próprios ou `@radix-ui` se necessário, mas de preferência com elementos básicos React + Tailwind dado que é protótipo.
- UI components seguem padrão Base UI (`@base-ui/react`) — não Radix UI diretamente.
- Dark mode: `forcedTheme="dark"` via next-themes.
- Dados mockados em `src/lib/mock/`.
- Zustand store: `usePlaygroundStore` (stub existente em `src/stores/use-playground-store.ts`).
- Rota: `src/app/(platform)/playground/page.tsx` (stub existente).
- Commits em português brasileiro, sem "Co-Authored-By".

---

## Artefatos existentes a reaproveitar

| Arquivo | Estado | Uso |
|---------|--------|-----|
| `src/app/(platform)/playground/page.tsx` | Stub | Substituir pelo playground real |
| `src/stores/use-playground-store.ts` | Stub | Definir estado completo do playground |
| `react-resizable-panels` v3.0.6 | Instalado | Split pane chat/trace |
| `src/lib/mock/` | Existente | Adicionar `playground-responses.ts` |

---

## Requisitos satisfeitos por este design

| Requisito | Como satisfeito |
|-----------|----------------|
| PLAY-01: resposta com latency realista (1.5–3s) char-by-char | Pool mockado + setInterval ~20ms/char |
| PLAY-02: trace com tool calls, args e latency por step | Card colapsável com 3 tipos de step |
| PLAY-03: steps revelados progressivamente durante streaming | `revealAt` threshold por step |
| PLAY-04: metrics de tokens e custo por exchange | Aba Metrics com input/output tokens + cost |
| PLAY-05: clear conversation sem reload | Ação no store que zera messages + trace + metrics |
| PLAY-06: seleção de agente via URL param ou dropdown | Query param `agentId` + fallback dropdown |
