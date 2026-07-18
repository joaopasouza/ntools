# Phase 2: Agent Editor - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-17
**Phase:** 02-agent-editor
**Areas discussed:** Layout & painel, Seleção e rota do agente, Preview ao vivo, Save/Publish UX + dirty flag

---

## Layout & Painel

### Painéis redimensionáveis ou layout fixo?

| Option | Description | Selected |
|--------|-------------|----------|
| Redimensionável (react-resizable-panels) | Dois painéis side-by-side, drag handle no meio. Stack já listado no CLAUDE.md. autoSaveId persiste o tamanho entre sessões. VS Code-style. | ✓ |
| Fixo 60/40 | Editor 60%, preview 40%. Mais simples de implementar, menos código. | |
| Full-width com preview abaixo | Editor no topo, preview embaixo (layout vertical). Usa mais scroll. | |

**User's choice:** Redimensionável (react-resizable-panels)

---

### Ratio inicial dos painéis?

| Option | Description | Selected |
|--------|-------------|----------|
| 60/40 | Editor maior — dev passa mais tempo escrevendo do que lendo o preview. | ✓ |
| 50/50 | Equilíbrio simétrico. Preview ganha mais espaço. | |
| 70/30 | Editor domina; preview é compacto. | |

**User's choice:** 60/40

---

### Mínimo de largura no painel de preview?

| Option | Description | Selected |
|--------|-------------|----------|
| 20% mínimo | minSize={20}. Preview sempre visível. | ✓ |
| 15% mínimo | Editor pode ser expandido até 85%. | |
| Sem mínimo | Dev pode 'esconder' o preview arrastando até 0. | |

**User's choice:** 20% mínimo

---

### Header da página do editor?

| Option | Description | Selected |
|--------|-------------|----------|
| Nome do agente + dirty flag | Header mostra 'AgentName •' com ponto laranja quando há alterações não salvas. | ✓ |
| Só título 'Agent Editor' | Header genérico, sem contexto do agente ativo. | |

**User's choice:** Nome do agente + dirty flag

---

## Seleção e Rota do Agente

### Padrão de rota para o editor?

| Option | Description | Selected |
|--------|-------------|----------|
| /agents/[id]/edit (nested dynamic route) | URL identifica unicamente o agente. Botão 'Edit' no AgentCard usa next/link. Padrão REST-ish. | ✓ |
| /agents/editor?id=xxx (query param) | Rota única, agente identificado via ?id=. Mais simples mas URL menos legível. | |
| Estado global (sem ID na URL) | Editor lê selectedAgentId do store. Não permite deep-link. | |

**User's choice:** /agents/[id]/edit

---

### Criação de novo agente?

| Option | Description | Selected |
|--------|-------------|----------|
| Botão 'New Agent' no dashboard | Cria agente vazio no store e navega para /agents/[id]/edit. Editor abre com YAML template mínimo. | ✓ |
| Rota /agents/new dedicada | URL /agents/new. Editor cria no store só ao salvar. Dois modos (edit vs create). | |
| Modal de criação no dashboard | Modal com campos nome + modelo. Dois passos para iniciar a edição. | |

**User's choice:** Botão 'New Agent' no dashboard

---

### ID inválido na rota?

| Option | Description | Selected |
|--------|-------------|----------|
| Redirect para /agents | useEffect: se agente não encontrado, router.replace('/agents'). Simples e seguro. | ✓ |
| Estado de erro inline | Página renderiza 'Agent not found' com botão 'Go to Dashboard'. | |
| next/notFound() | Retorna 404. Semanticamente correto mas parece erro de servidor num protótipo. | |

**User's choice:** Redirect para /agents

---

## Preview ao Vivo

### Reutilizar AgentCard ou componente dedicado?

| Option | Description | Selected |
|--------|-------------|----------|
| Componente dedicado LivePreviewCard | Sem interatividade, mais detalhes. Criado em src/components/editor/. | ✓ |
| Reutilizar AgentCard com props extras | Adicionar prop variant='preview'. Menos código mas mistura responsabilidades. | |

**User's choice:** LivePreviewCard dedicado

---

### Campos do preview?

| Option | Description | Selected |
|--------|-------------|----------|
| Nome + Modelo + System prompt (truncado) + contagem de tools | Alinhado com EDITOR-03. System prompt ~120 chars. Tools como 'N tools configured'. | ✓ |
| Todos os campos do Agent type | System prompt completo em scroll, tools listadas. Preview vira formulário. | |
| Só nome + modelo + status badge | Preview minimalista. Pouco contexto para o dev. | |

**User's choice:** Nome + Modelo + System prompt (truncado) + contagem de tools

---

### Comportamento durante erro de parse?

| Option | Description | Selected |
|--------|-------------|----------|
| Mantém último estado válido | Preview não pisca/some ao digitar. Dev vê estado anterior enquanto corrige. | ✓ |
| Mostra placeholder/skeleton | Preview troca para skeleton animado durante erro. Mais disruptivo visualmente. | |
| Esconde o preview | Preview some, aparece 'Fix YAML to see preview'. Muito invasivo — layout muda com cada typo. | |

**User's choice:** Mantém último estado válido

---

## Save/Publish UX + Dirty Flag

### Feedback visual ao salvar?

| Option | Description | Selected |
|--------|-------------|----------|
| Toast de sucesso (bottom-right) | 'Agent published successfully'. Desaparece em ~3s. Não interrompe fluxo. | ✓ |
| Banner inline no header | 'Saved!' no topo da página, desaparece em 2s. | |
| Só o botão muda (Saving... → Saved) | Botão indica estado via label. Não persiste — dev pode perder o feedback. | |

**User's choice:** Toast de sucesso (bottom-right)

---

### O que muda no store ao salvar?

| Option | Description | Selected |
|--------|-------------|----------|
| Status → 'active' + campos parsed do YAML persistidos | Agent atualizado com name, model, systemPrompt, tools + status='active'. Zustand persist cuida do localStorage. | ✓ |
| Só persiste o YAML como string bruta | Store guarda YAML raw. Parse acontece ao usar o agente. Quebra o Agent type. | |

**User's choice:** Status muda para 'active' + YAML atual é persistido no store

---

### Dirty flag — onde e como?

| Option | Description | Selected |
|--------|-------------|----------|
| Ponto laranja no header + botão Save ativo | Header: 'AgentName •'. Botão Save disabled quando não há alterações. Padrão de IDEs. | ✓ |
| Badge 'Unsaved changes' na toolbar | Badge em amarelo acima do editor. Some ao salvar. Mais explícito mas ocupa espaço. | |
| Tooltip no botão Save ao hover | Tooltip 'X fields modified'. Discreto mas menos visível sem interação. | |

**User's choice:** Ponto laranja no header + botão Save ativo

---

## Claude's Discretion

- Debounce timing do live preview (recomendado 300ms conforme CLAUDE.md)
- Tema CodeMirror: `@codemirror/theme-one-dark` (já no stack)
- Altura mínima e scroll behavior do editor dentro do painel
- Label exato do botão Save ("Save" vs "Publish" vs "Save & Publish")
- Keyboard shortcut Cmd+S — implementar se encaixar naturalmente

## Deferred Ideas

- Sidebar/lista de agentes dentro do editor para navegação entre agentes — v2
- Botão 'Discard changes' explícito — redirect ao dashboard já descarta implicitamente
- Diff view entre versão salva e atual (EDIT-V2-01) — v2 requirements
