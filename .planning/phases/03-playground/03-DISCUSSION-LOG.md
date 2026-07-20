---
phase: 03-playground
session: 2026-07-19
areas: 4
status: complete
---

# Phase 3 Discussion Log

## Área 1: Seleção de agente

**Q: Como o usuário seleciona o agente no playground?**
→ Link do editor: botão "Playground" no header do editor navega para `/playground?agentId=xxx`

**Q: O que o header do playground exibe?**
→ Nome do agente + badge de modelo

**Q: O que acontece ao navegar direto para /playground via sidebar?**
→ Mostra dropdown de seleção de agente

**Q: Onde fica o botão Playground no editor?**
→ Header do editor, ao lado de Publish

## Área 2: Layout chat + trace

**Q: Layout do playground?**
→ Split pane horizontal: chat esquerda (60%) | trace direita (40%), react-resizable-panels

**Q: Estrutura do painel de trace?**
→ Duas tabs: Trace | Metrics

**Q: Input fixo ou scroll com conteúdo?**
→ Input fixo no bottom

**Q: Painel de trace colapsável?**
→ Sim, toggle para colapsar/expandir

## Área 3: Streaming simulado

**Q: Como o streaming funciona visualmente?**
→ Character-by-character com cursor piscante (~20ms/char)

**Q: Respostas fixas ou variadas?**
→ Pool de respostas fixas rotacionando (4-6 respostas em round-robin)

## Área 4: Trace — estrutura e reveal

**Q: Como os steps aparecem no trace?**
→ Progressivo: steps aparecem um a um conforme streaming avança (revealAt threshold)

**Q: Estrutura de um step?**
→ Card colapsável: tipo + nome + latency no header, args/result no body (colapsado por padrão)

**Q: Tipos de step?**
→ tool_call + llm_thinking + tool_result

**Q: O que a aba Metrics exibe?**
→ Input tokens + Output tokens + Custo estimado por exchange + total acumulado da sessão
