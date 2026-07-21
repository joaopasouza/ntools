# Requirements: ntools — Agent Platform Frontend

**Defined:** 2026-07-17
**Core Value:** Um dev técnico consegue criar e testar um agente completo (com ferramentas MCP conectadas) em uma única sessão, sem sair da plataforma.

## v1 Requirements

### Shell

- [x] **SHELL-01**: Dev vê dashboard com lista de agentes criados (cards com nome, modelo, status)
- [x] **SHELL-02**: Dev navega entre as 4 áreas da plataforma via sidebar persistente com estado ativo
- [x] **SHELL-03**: UI carrega em dark mode sem flash de tela branca (sem FOUC)

### Editor

- [x] **EDITOR-01**: Dev edita configuração do agente em editor YAML com syntax highlighting e número de linha
- [x] **EDITOR-02**: Dev vê feedback inline quando o YAML é inválido (banner de erro, não falha silenciosa)
- [x] **EDITOR-03**: Dev vê preview ao vivo do agente (nome, modelo, trecho do system prompt, contagem de ferramentas) atualizado a cada keystroke válido
- [x] **EDITOR-04**: Dev alterna entre modo YAML e JSON com conversão round-trip
- [x] **EDITOR-05**: Dev salva/publica agente (muda status para Active, persiste no store)
- [x] **EDITOR-06**: Dev vê indicador de alterações não salvas (dirty flag)

### Editor Form Redesign (Phase 2.1)

- [x] **EDITOR-FORM-01**: Dev preenche Name, Model, System Prompt, User Prompt, Tools e Status via campos de formulário estruturado no painel esquerdo
- [x] **EDITOR-FORM-02**: O painel direito exibe YAML/JSON gerado automaticamente dos valores do formulário, atualizado em tempo real
- [x] **EDITOR-FORM-03**: O painel direito é somente leitura — o dev não pode editar o código diretamente
- [x] **EDITOR-FORM-04**: O toggle YAML↔JSON no painel direito converte o conteúdo sem perda de dados
- [x] **EDITOR-FORM-05**: A tela funciona para criação de novo agente e para edição de agente existente (campos pré-preenchidos)

### Playground

- [x] **PLAY-01**: Dev envia mensagens para o agente e vê respostas simuladas com latência realista (1.5–3s)
- [x] **PLAY-02**: Dev vê resposta do agente sendo gerada caractere a caractere (streaming simulado)
- [x] **PLAY-03**: Dev vê painel lateral de trace com os tool calls executados, argumentos e latência por step
- [x] **PLAY-04**: Dev vê o trace se revelando progressivamente durante a geração da resposta
- [x] **PLAY-05**: Dev vê contagem de tokens e estimativa de custo por mensagem no painel de trace
- [x] **PLAY-06**: Dev limpa a conversa e começa uma nova sessão

### MCP

- [x] **MCP-01**: Dev vê catálogo de servidores MCP disponíveis com badge de status (Connected/Error/Offline/Connecting)
- [x] **MCP-02**: Dev adiciona servidor MCP customizado informando nome, URL/comando e descrição
- [x] **MCP-03**: Dev inspeciona as ferramentas expostas por um servidor MCP (nome, descrição, parâmetros em tabela formatada)
- [x] **MCP-04**: Dev conecta um servidor MCP a um agente específico via modal com picker de agente
- [x] **MCP-05**: Dev vê lista de MCPs já conectados a um agente na página de detalhe do servidor

### Templates

- [ ] **TMPL-01**: Dev vê catálogo de templates de agente com tags de domínio (Suporte, Vendas, RH, Financeiro)
- [ ] **TMPL-02**: Dev filtra templates por domínio/tag
- [ ] **TMPL-03**: Dev visualiza o YAML do template antes de criar (preview read-only no editor)
- [ ] **TMPL-04**: Dev cria agente a partir de template — YAML é pré-populado no editor e navegação vai para o editor

## v2 Requirements

### Editor Avançado

- **EDIT-V2-01**: Dev vê diff entre versão salva e versão atual no editor
- **EDIT-V2-02**: Dev acessa histórico de versões do agente (changelog)
- **EDIT-V2-03**: Dev compara lado a lado dois modelos diferentes com o mesmo prompt

### Playground Avançado

- **PLAY-V2-01**: Dev testa mais de um agente conversando entre si (multi-agent)
- **PLAY-V2-02**: Dev vê dashboard de uso histórico (tokens, latência, custo ao longo do tempo)

### MCP Avançado

- **MCP-V2-01**: Dev autentica servidor MCP com OAuth ou API key
- **MCP-V2-02**: Dev vê logs de chamadas de ferramentas por servidor

### Colaboração

- **COLLAB-01**: Dev compartilha agente com outro usuário via link
- **COLLAB-02**: Dev publica agente no catálogo da comunidade

## Out of Scope

| Feature | Reason |
|---------|--------|
| Autenticação / login | Prototipo — foco em fluxo, não em segurança |
| Backend real / APIs de LLM | Dados mockados — evita complexidade prematura |
| Deploy de agente para produção | Fora do escopo desta iteração |
| Drag-and-drop visual flow builder | Contradiz o design YAML-first; semanas de trabalho |
| Upload de documentos / RAG | Superfície de produto diferente, não está no escopo |
| Analytics / dashboards históricos | Gráficos estáticos enganam; adicionam ruído |
| RBAC / multi-tenancy / billing | Fora do escopo do protótipo |
| Multi-usuário / colaboração em tempo real | Usuário único por sessão |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SHELL-01 | Phase 1 | Complete |
| SHELL-02 | Phase 1 | Complete |
| SHELL-03 | Phase 1 | Complete |
| EDITOR-01 | Phase 2 | Complete |
| EDITOR-02 | Phase 2 | Complete |
| EDITOR-03 | Phase 2 | Complete |
| EDITOR-04 | Phase 2 | Complete |
| EDITOR-05 | Phase 2 | Complete |
| EDITOR-06 | Phase 2 | Complete |
| EDITOR-FORM-01 | Phase 2.1 | Complete |
| EDITOR-FORM-02 | Phase 2.1 | Complete |
| EDITOR-FORM-03 | Phase 2.1 | Complete |
| EDITOR-FORM-04 | Phase 2.1 | Complete |
| EDITOR-FORM-05 | Phase 2.1 | Complete |
| PLAY-01 | Phase 3 | Complete |
| PLAY-02 | Phase 3 | Complete |
| PLAY-03 | Phase 3 | Complete |
| PLAY-04 | Phase 3 | Complete |
| PLAY-05 | Phase 3 | Complete |
| PLAY-06 | Phase 3 | Complete |
| MCP-01 | Phase 4 Plan 01-02 | In Progress (store done, UI Plan 02) |
| MCP-02 | Phase 4 Plan 01-02 | In Progress (addServer done, dialog Plan 02) |
| MCP-03 | Phase 4 | Complete |
| MCP-04 | Phase 4 Plan 01-03 | In Progress (connectAgentToServer done, dialog Plan 03) |
| MCP-05 | Phase 4 | Complete |
| TMPL-01 | Phase 5 | Pending |
| TMPL-02 | Phase 5 | Pending |
| TMPL-03 | Phase 5 | Pending |
| TMPL-04 | Phase 5 | Pending |

**Coverage:**

- v1 requirements: 24 total
- Mapped to phases: 24
- Unmapped: 0 ✓

---
*Requirements defined: 2026-07-17*
*Last updated: 2026-07-17 after initial definition*
