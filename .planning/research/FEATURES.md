# Feature Landscape

**Domain:** AI Agent Platform Frontend — Developer-Focused (Conversational Agent Creation)
**Researched:** 2026-07-17
**Confidence:** HIGH — cross-validated across LangSmith, AgentOps, Dify, Flowise, Botpress, Voiceflow, OpenAI Assistants Playground

---

## Context

This analysis covers the specific 4-area scope defined in PROJECT.md:
1. Agent editor (YAML/JSON + live preview)
2. MCP server management
3. Playground (chat + execution trace)
4. Concierge template catalog

All complexity ratings are for a **mock prototype** (mocked data, no real backend). "Low" means 1-2 hours; "Medium" means a half-day; "High" means a full day or more.

---

## Table Stakes

Features developers expect to see. Missing any of these causes immediate credibility loss. Platforms surveyed (LangSmith, AgentOps, Dify, Flowise, OpenAI Assistants, Botpress, Voiceflow) all have every item on this list.

| Feature | Why Expected | Complexity (prototype) | Notes |
|---------|--------------|----------------------|-------|
| Syntax-highlighted YAML/JSON editor | Any developer-facing config UI uses CodeMirror or Monaco — a plain `<textarea>` is a non-starter | Medium | Use CodeMirror 6 (~80KB) over Monaco (~2MB) for prototype. Same UX at 4% of bundle cost. |
| Inline parse error feedback | LangSmith, Dify all show inline error banners. A silent-fail editor looks broken. | Medium | Parse on change (debounced 300ms) with `js-yaml`; show banner + stop preview update on error. |
| Live preview of agent config | OpenAI Playground normalised "configure + see result immediately." Any agent editor without it feels like a form submission from 2010. | Medium | Preview is a rendered card (name, model, system prompt excerpt, tool count) — not a full render engine. |
| Agent dashboard / list | Every platform has a home page listing created items. Required for navigation. | Low | Cards with: agent name, model badge, MCP tool count, status (Draft/Active), last modified. |
| Agent status badges | Draft / Active / Error. Devs need to know what's live at a glance. | Low | Color-coded pill badges. At least one "Error" agent in mock data to show the state. |
| Sidebar navigation | Between the 4 main areas. Every developer dashboard (Vercel, Railway, Linear) uses this pattern. | Low | Active state on current section. Icons + labels. Collapsible is nice but not required for prototype. |
| MCP server list / catalog | MCP is now the standard protocol (Anthropic, adopted by Linux Foundation late 2025). Any agent platform without a server browser looks unaware of the current ecosystem. | Low | Table or card list: server name, URL/command, status badge, tool count. |
| MCP server status indicator | Connected / Disconnected / Error / Connecting. Without status the list looks decorative. | Low | Color-coded dot/badge. Include at least one "Error" server in mock data. |
| MCP tool inspection | Devs need to see what tools a server exposes before connecting it to an agent. AgentOps, Dify, and Claude's own MCP inspector all expose this. | Medium | Expandable panel per server showing tool name, description, parameter list. |
| Connect MCP server to agent | The core workflow of the MCP management area. Without it, the server list is read-only and useless. | Medium | Modal or drawer: pick agent from dropdown, confirm. Updates agent's tool list in mock store. |
| Playground chat interface | Table stakes since OpenAI Playground (2023). Devs will not evaluate an agent without being able to send it a message. | Low | Standard message bubbles (user right, agent left), send input, clear conversation. |
| Execution trace panel | LangSmith, AgentOps, Honeycomb Agent Timeline, MLflow LLM Tracing all normalized this. A playground with no trace is considered incomplete by any developer who has used any observability tool. | Medium | List of trace events: tool call (name + args summary), tool result, LLM call, final response. Each shows latency (ms) and token count. |
| Template catalog | OpenAI has system prompt templates; Dify, Botpress, Voiceflow, and Kore.ai all have template marketplaces. Devs expect "starting points" — blank slate creation is friction. | Low | Grid of cards: template name, domain tag (Support, Sales, HR), description, "Use Template" CTA. |
| Create agent from template | Templates are worthless without this action. The template opens the YAML editor pre-populated. | Medium | "Use Template" writes template YAML into editor state + navigates to editor. |
| Save / publish agent | The primary editor action. Without it, the editor is a toy. | Low | "Save" updates mock store; "Publish" changes status to Active. Both no-ops against real backend. |

---

## Differentiators

Features that set this platform apart. Not expected, but valued by the developer audience. Include at least 2-3 of these to make the prototype feel opinionated rather than generic.

| Feature | Value Proposition | Complexity (prototype) | Notes |
|---------|-------------------|----------------------|-------|
| Split-pane YAML editor + rendered preview | Code-first devs get raw control; the preview confirms intent without leaving the editor. Dify and Flowise have visual builders, but nobody offers YAML-with-live-preview for this audience. | High | Left pane: editor. Right pane: agent card that re-renders on every valid parse. Split handle is optional — fixed 50/50 is fine for prototype. |
| Tool schema viewer (formatted table) | Showing the raw JSON Schema of an MCP tool as a rendered table (param name, type, required, description) is dramatically more useful than dumping the raw JSON. No surveyed platform does this well in-UI. | Medium | Table with columns: Parameter, Type, Required, Description. Render from tool's `inputSchema`. |
| Execution trace with simulated progressive reveal | Trace events appearing one-by-one as the mock response "runs" — not a dump at the end. Makes the async nature of agent execution tangible. AgentOps waterfall does this in post-run replay; doing it live in the playground is differentiating. | High | Use `setTimeout` staggered by step index during mock response generation. Tool call appears at t=0.5s, result at t=1.2s, final response at t=2.5s. |
| Template YAML preview before creating | Show the agent's YAML config in the template detail view. Devs want to know what they're starting from. No surveyed platform exposes this. | Medium | Syntax-highlighted read-only CodeMirror pane in template detail drawer/modal. |
| MCP tool capability matrix on agent detail | A table on the agent showing: Server → Tools, one row per tool. Gives instant understanding of the agent's full capability set without opening each server individually. | Medium | Rendered table below agent config card: columns = Server, Tool Name, Description. |
| Copy-to-clipboard on trace tool calls | Each tool call entry in the trace has a copy button for the raw input JSON and raw output JSON. Small detail that signals "this is for developers." | Low | `navigator.clipboard.writeText` on formatted JSON. |
| Mock response streaming (character-by-character) | Without streaming, the playground feels like a static Q&A. With it, the interaction feels like the real product. Voiceflow and OpenAI Playground both simulate streaming in their demos. | Medium | Use `setInterval` to append characters from the full mock response string, clearing when complete. |
| Domain-coherent mock data narrative | A consistent set of 3-4 named agents (Tier-1 Support, Sales Qualification, HR Onboarding, Finance Query) that appear across dashboard, editor, playground, and traces with matching data. Rare in prototypes but creates the "this is real" feeling. | Low (effort is authoring, not code) | Write once in `/lib/mock/`; import everywhere. Each agent has matching MCP servers, trace events, and template lineage. |

---

## Anti-Features

Things to explicitly not build in this prototype. Each one was tempting enough that another platform built it prematurely and regretted the complexity.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| Drag-and-drop visual flow builder | Flowise and Dify both built this. It is a different product paradigm than YAML-first and would contradict the project's core design decision. Building even a basic node canvas takes weeks. | Stick to YAML/JSON editor. The split-pane preview achieves "see what you're building" without the node graph. |
| Login / authentication screen | Out of scope per PROJECT.md. Building auth adds a gate that slows down prototype evaluation. | Hard-code a mock user (name + avatar in the header). No login required. |
| Historical analytics / token usage dashboards | LangSmith has this; it takes months to build correctly. In a prototype, static charts that don't reflect real usage are misleading and add noise. | Single-session trace in the playground is enough to demonstrate the observability story. |
| Multi-agent orchestration (agent-calls-agent) | LangGraph, CrewAI, and Dify multi-agent workflows are powerful but out of scope for the single-agent creation flow being validated. | Show a single trace with tool calls. Multi-agent is a future milestone. |
| RAG / knowledge base / document upload | Dify and Flowise both have this. Not in the 4 scope areas. Adds significant UX surface (upload, chunking status, retrieval config). | MCP tools are the mechanism for external knowledge in this platform — make that the story. |
| Version history / agent changelog | Git-for-agents is compelling but adds state management complexity that buys nothing in a UX prototype. | "Last saved: X minutes ago" timestamp on the editor is sufficient to imply persistence. |
| A/B prompt testing / evaluation runs | LangSmith's core differentiator. Not relevant to creation and configuration validation. | Skip entirely. Not in scope. |
| Side-by-side model comparison | Interesting in production. In a mock prototype, comparing two identical mocked responses adds no value. | Show model name as a dropdown in the agent config. Single-model playground is enough. |
| Billing / usage metering | Completely out of scope. | Do not even add a "Usage" nav item as a placeholder — it sets wrong expectations. |
| RBAC / team management | Out of scope per PROJECT.md. | Single implicit user. No workspace/org concept needed. |
| Real-time collaboration (multi-cursor) | Out of scope per PROJECT.md. | Ignore. |
| Deploy agent to production (webhook, embed, API key) | Out of scope per PROJECT.md. | A disabled "Deploy" button with a tooltip "Coming soon" is acceptable if space is needed; otherwise omit. |

---

## Feature Dependencies

```
Global Store (Zustand) → ALL features (agents, MCP servers must persist across routes)

Agent Dashboard (list) → Agent Editor (edit existing)
                       → Playground (select agent to test)

Agent Editor (YAML + preview) → Save Agent → Agent Dashboard (updated)
                               → Template Catalog → Create from Template → Editor pre-populated

MCP Server List → Tool Inspection (expand server)
               → Connect to Agent → Agent Editor (tools section updated)

Playground Chat → Execution Trace Panel (same session state)
               → Must know which agent is active (from global store)

Template Catalog → Template Detail (preview YAML) → Create from Template → Editor
```

---

## MVP Recommendation

For a navigable prototype that validates the 4 core UX flows in a single session:

**Prioritize (build first, required for demo story):**
1. Foundation: layout, sidebar, global Zustand store, mock data module with coherent narrative
2. Agent Dashboard: list with cards (status, model, tool count)
3. Agent Editor: CodeMirror 6 with YAML mode, inline validation, live preview card, save action
4. MCP Server Management: server list with status, tool inspection panel, connect-to-agent flow
5. Playground: chat interface with simulated latency + streaming, execution trace panel with progressive reveal
6. Template Catalog: grid with domain tags, template detail with YAML preview, create-from-template action

**Defer to later (post-prototype):**
- Split-pane handle drag (start with fixed 50/50 split)
- Tool capability matrix (nice differentiator, not core to demo flow)
- Copy-to-clipboard on trace (30-minute add, do after core is working)
- Any feature in the Anti-Features section

---

## Sources

- [Dify — Production-ready Agentic Workflow Platform](https://dify.ai/developer)
- [Flowise — Build AI Agents Visually](https://flowiseai.com/)
- [LangSmith — AI Agent & LLM Observability](https://www.langchain.com/langsmith-platform)
- [AgentOps — Session Waterfall and Trace UI](https://docs.agentops.ai/)
- [Honeycomb Agent Timeline — Waterfall Visualization](https://www.honeycomb.io/blog/agent-timeline-generally-available)
- [OpenAI Assistants Playground — No-code agent prototyping](https://community.openai.com/t/assistants-in-the-playground-then-use-in-the-api/510532)
- [Botpress — Developer UI and Flow Builder](https://botpress.com/developers)
- [Voiceflow — Agent Builder Developer Experience](https://www.voiceflow.com/features/platform-overview)
- [Best MCP Server Management Platforms 2026](https://www.getmaxim.ai/articles/best-mcp-server-management-platforms-for-ai-teams-in-2026/)
- [AI UX Patterns — 172 categorized patterns](https://aiuxplayground.com/patterns/)
- [Microsoft UX Design for Agents](https://microsoft.design/articles/ux-design-for-agents/)
- [Kore.ai Marketplace — Agent template catalog reference](https://www.kore.ai/ai-marketplace)
