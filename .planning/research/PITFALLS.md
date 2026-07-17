# Domain Pitfalls

**Domain:** AI Agent Platform Frontend Prototype (Next.js App Router + Tailwind CSS)
**Researched:** 2026-07-17
**Confidence:** HIGH (established patterns, community-sourced, cross-validated)

---

## Critical Pitfalls

Mistakes that cause rewrites, broken demos, or stakeholder distrust.

---

### Pitfall C-1: Monaco Editor Crashes on SSR

**What goes wrong:** Importing `monaco-editor` or `@monaco-editor/react` directly in a Next.js component causes a build-time or runtime crash: `ReferenceError: window is not defined`. The editor never renders; the page is blank or throws.

**Why it happens:** Monaco reads `window` and `document` at import time. Next.js App Router evaluates Server Components on the server where those globals do not exist. Even in Client Components, static import is enough to trigger the crash if the module is not properly tree-shaken.

**Consequences:** The entire agent editor page is broken. Happens silently in development if you forget to test a production build.

**Prevention:** Always load the editor with `next/dynamic` and `ssr: false`:
```tsx
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });
```
Add a `loading` prop with a skeleton so the panel does not flash empty.

**Detection:** Build error mentioning `window is not defined`; blank editor pane in production; React hydration warnings in the console.

**Phase:** Address in Phase 2 (Agent Editor) — first time the editor is wired up.

---

### Pitfall C-2: Global State Not Crossing Route Boundaries

**What goes wrong:** The agent being edited in `/agents/[id]/edit` is lost when the user navigates to `/playground`. The playground resets to a default or blank state. The prototype feels like disconnected apps.

**Why it happens:** Next.js App Router unmounts the previous route's component tree on navigation. Local `useState` is destroyed. Without a global store, state lives nowhere between pages.

**Consequences:** Core user flow ("create agent → test in playground") is broken. Stakeholders cannot demo the end-to-end path.

**Prevention:** Install Zustand from day one. Create a single `useAgentStore` that holds the currently selected/edited agent. Persist to `localStorage` with `zustand/middleware/persist` so refreshes also survive. Do not use React Context across route boundaries — it resets too.

**Detection:** Navigating away from the editor and returning shows a reset state; playground does not pre-select the agent you just edited.

**Phase:** Address in Phase 1 (Foundation) — wiring the store before any feature page is built prevents per-page rework.

---

### Pitfall C-3: YAML/JSON Editor With No Validation Feedback

**What goes wrong:** The editor accepts invalid YAML/JSON silently. The live preview stops updating because the parse fails, but the user sees no error marker. They spend minutes debugging invisible whitespace or a missing colon.

**Why it happens:** Monaco renders text; it does not validate by default. YAML validation requires an explicit schema or parser integration. JSON validation requires `setModelMarkers` or a language server.

**Consequences:** The core value proposition of "editor + live preview" breaks any time the user makes a typo. The prototype looks unfinished. For a developer audience, a non-validating code editor is immediately disqualifying.

**Prevention:**
- On every editor change (debounced 300ms), parse with `js-yaml` (for YAML mode) or `JSON.parse` (for JSON mode).
- On parse error, display an inline banner below the editor ("Invalid YAML — line 4: unexpected mapping") and stop updating the preview.
- On parse success, update the preview immediately.
- Do not rely on Monaco's built-in JSON language service alone; it validates schema, not parse correctness.

**Detection:** Typing a deliberate syntax error (e.g., missing quote) and observing no visual feedback.

**Phase:** Address in Phase 2 (Agent Editor) — build validation in the first pass, not as polish.

---

### Pitfall C-4: Mock Data Inconsistency Across Pages

**What goes wrong:** The dashboard shows agent "Customer Support Bot v2" with 3 MCP tools. The playground dropdown lists different agents. The template "Support Agent" shares no visible lineage with the existing agent. The prototype tells three different stories.

**Why it happens:** Mock data is embedded in each component file or page independently. There is no single source of truth.

**Consequences:** Stakeholders notice the inconsistency. The prototype loses credibility — not because the feature is wrong, but because the data narrative breaks immersion. "Is this real?" becomes "this is clearly fake."

**Prevention:**
- Create `/lib/mock/` at project start: `agents.ts`, `mcp-servers.ts`, `templates.ts`, `traces.ts`, `conversations.ts`.
- Every page imports from this module. No mock data lives in component files.
- Design a coherent narrative: 3-4 named agents that appear consistently. Their MCP servers, playground traces, and dashboard stats must match.

**Detection:** Spot-check: does the agent shown in the editor match the one in the playground sidebar? Does the trace count in the dashboard match the conversations in the playground?

**Phase:** Address in Phase 1 (Foundation) — create the mock data module before any feature is built.

---

### Pitfall C-5: Dark Mode Flash of Unstyled Content (FOUC)

**What goes wrong:** On first load, the page briefly renders in light mode before the JavaScript applies the `dark` class to `<html>`. Users see a white flash. On a dark-first platform targeting developers, this is jarring and looks amateurish.

**Why it happens:** Next.js renders the initial HTML on the server. If the `dark` class is added via JavaScript (e.g., in a `useEffect`), it runs after hydration — after the browser has already painted the light-mode version.

**Consequences:** Every page load has a visible flash. It is especially obvious on the editor and dashboard which have high contrast between dark backgrounds and code syntax highlighting.

**Prevention:** Two options, pick one:
1. **Always-dark (recommended for this prototype):** Add `className="dark"` directly to `<html>` in `app/layout.tsx`. Add `suppressHydrationWarning` on `<html>`. No JavaScript needed. Since this is a dark-mode-only prototype, this is the right approach.
2. **Toggle with persistence:** Use `next-themes`. Configure `defaultTheme="dark"` and `forcedTheme="dark"` if light mode is truly out of scope.

**Detection:** Open DevTools → Network → throttle to Slow 3G → reload. If you see a light flash before dark, the pitfall is present.

**Phase:** Address in Phase 1 (Foundation) — set `dark` class on `<html>` in the root layout before any component is built.

---

## Moderate Pitfalls

---

### Pitfall M-1: Two-Way Sync Between Form Fields and YAML

**What goes wrong:** The agent editor has both a raw YAML textarea/editor and form fields (agent name, model dropdown, system prompt textarea). Changing the YAML should update the fields. Changing a field should update the YAML. A naive implementation desynchronizes the two within minutes, with one overwriting the other.

**Why it happens:** Bidirectional sync requires a single source of truth. Most implementations start with "form controls YAML" then add "YAML controls form" as an afterthought, creating circular update loops.

**Prevention:** Treat the parsed YAML object as the single source of truth in the Zustand store. Form fields are derived views that dispatch updates to the store. The store serializes back to YAML for display. The YAML editor dispatches parse results to the store. There is never a direct form-to-YAML binding.

**Detection:** Change the agent name in the form field → check the YAML. Change the name in the YAML → check the form field. Both must reflect the same value.

**Phase:** Phase 2 (Agent Editor).

---

### Pitfall M-2: Placeholder Mock Data That Looks Like a Test

**What goes wrong:** Agents are named "Agent 1", "Test Bot", "My Agent". System prompts say "You are a helpful assistant." MCP servers are called "server1" at `http://localhost:3000`. Templates are titled "Template A". Stakeholders and evaluators immediately recognize this as scaffolding, not a real product.

**Why it happens:** Developers write placeholder data during implementation and plan to replace it "later." Later never comes.

**Consequences:** The prototype fails to build confidence. Evaluators mentally discount everything they see. The core goal — "validate UX/flows" — is undermined because nobody is experiencing a realistic product.

**Prevention:** Write all mock data as if for a real product demo. Use:
- Agent names: "Tier-1 Support Agent", "Sales Qualification Bot", "HR Onboarding Assistant"
- System prompts: multi-paragraph, with persona, constraints, and examples
- MCP server names: "CRM Tools Server", "Ticketing System MCP", "Knowledge Base Connector"
- Tool names: `create_ticket`, `lookup_customer`, `escalate_issue`
- Realistic URLs: `https://crm-mcp.internal.acme.com/mcp`

**Phase:** Phase 1 (Foundation) — bake this into `/lib/mock/` from the start.

---

### Pitfall M-3: Playground Chat With No Simulated Latency

**What goes wrong:** The user sends a message in the playground. The mock response appears instantly. There is no typing indicator, no streaming effect, no perceived "thinking." The feature feels like a static content switch, not an AI interaction.

**Why it happens:** With mock data, there is no async operation to wait for, so developers return the response synchronously.

**Consequences:** The playground fails to convey what the real product will feel like. Stakeholders cannot evaluate the "loading state" UX. The trace panel has no time to appear progressively.

**Prevention:**
- Add an artificial delay of 1.5-3 seconds on all mock LLM responses.
- Implement a typing indicator ("Agent is thinking…") during the delay.
- Stream the mock response character by character using a `setInterval` to simulate token streaming.
- Show trace events appearing progressively (tool call → tool result → generating response) during the delay.

**Phase:** Phase 4 (Playground).

---

### Pitfall M-4: MCP Server List Without Status States

**What goes wrong:** All MCP servers are shown identically — same card layout, no indicator of whether they are connected, erroring, or offline. A developer looking at this immediately asks "how do I know if this is working?"

**Why it happens:** It is easy to mock the happy path. Status states require designing error/warning variants.

**Prevention:** Add a `status` field to mock MCP server data: `"connected" | "error" | "offline" | "connecting"`. Show color-coded badges. Include at least one "error" server in the mock data to demonstrate the error state. Add a "Reconnect" button on erroring servers (no-op in the prototype).

**Phase:** Phase 3 (MCP Server Management).

---

### Pitfall M-5: Editor Without Explicit Height Collapses to Zero

**What goes wrong:** Monaco (and CodeMirror) requires an explicit height on the container element. Without it, the editor renders with 0px height and is invisible. The page looks like the feature is missing.

**Why it happens:** Both editors are not standard block elements that grow with content. They require a bounded container.

**Prevention:** Always wrap the editor in a container with explicit height:
```tsx
<div className="h-[500px]"> {/* or flex-1 with a flex parent that has h-screen */}
  <MonacoEditor height="100%" ... />
</div>
```
For the split-pane layout (editor + preview), use CSS Grid with `grid-rows-[1fr]` or a flex parent with `overflow-hidden`.

**Detection:** Inspecting the editor container in DevTools shows `height: 0`.

**Phase:** Phase 2 (Agent Editor).

---

### Pitfall M-6: App Router `"use client"` Boundary Placed Too High

**What goes wrong:** A developer adds `"use client"` to a page-level component to handle a single interactive element. This opts the entire page's component tree out of Server Components, bloating the JS bundle unnecessarily and preventing RSC benefits.

**Why it happens:** The directive is easy to add at the top level and it "makes the error go away." The developer does not think about the boundary placement.

**Prevention:** Push `"use client"` boundaries as low as possible. The page layout (sidebar, header, nav) can remain a Server Component. Only the editor panel, chat panel, and interactive controls need to be Client Components. Use a pattern like:
```
app/agents/[id]/edit/page.tsx          ← Server Component (no "use client")
  └─ components/agent-editor/index.tsx ← "use client" (only the editor)
```

**Phase:** All phases — establish the pattern in Phase 1 and enforce it consistently.

---

### Pitfall M-7: Hardcoded Color Values Instead of Semantic Tokens

**What goes wrong:** The entire codebase uses `bg-gray-900`, `text-gray-400`, `border-gray-700` directly. When the design team wants to adjust the dark palette (e.g., surface cards should be `gray-850` not `gray-800`), it requires a global search-and-replace across hundreds of class names.

**Why it happens:** Tailwind's utility classes are immediately available and feel productive. Semantic tokens require upfront setup.

**Prevention:** Define a small set of semantic tokens in `tailwind.config.ts`:
```js
colors: {
  surface: { DEFAULT: '#111827', elevated: '#1f2937', overlay: '#374151' },
  border: { DEFAULT: '#374151', subtle: '#1f2937' },
  text: { primary: '#f9fafb', secondary: '#9ca3af', muted: '#6b7280' },
  accent: { DEFAULT: '#6366f1', hover: '#4f46e5' }
}
```
Use `bg-surface`, `bg-surface-elevated`, `text-primary`, `border-DEFAULT` etc. Reserve raw gray scale for edge cases.

**Phase:** Phase 1 (Foundation) — configure tokens before the first component is built.

---

### Pitfall M-8: Missing Empty States in Lists

**What goes wrong:** When an agent has no MCP tools connected, the tools section shows nothing — no text, no illustration, no action. Same for an empty agent list, empty template search results. The UI looks broken.

**Why it happens:** Mock data always has content, so empty states are never tested during development.

**Prevention:** Design empty states for every list before building the list itself:
- Agent list: "No agents yet. Create your first agent →"
- MCP tools: "No tools connected. Add an MCP server to this agent →"
- Template search: "No templates match your filter. Clear filters →"

Add at least one empty-state variant in Storybook or a dedicated route if no Storybook.

**Phase:** Respective feature phases (2, 3, 5). Add a reminder in the phase plan.

---

## Minor Pitfalls

---

### Pitfall m-1: `key` Prop Using Array Index

**What goes wrong:** Dynamic lists (agent list, template catalog, MCP server list) use array index as the React `key`. When items are added, removed, or reordered, React reconciles incorrectly — items flash, inputs lose focus, animations glitch.

**Prevention:** Use stable IDs (`agent.id`, `server.id`) from the mock data as keys. Every mock data object must have a unique `id` field.

**Phase:** Any phase that introduces a list — address at the time the list is built.

---

### Pitfall m-2: SVG Icons With Hardcoded Fill Colors

**What goes wrong:** Icon SVGs use `fill="#000000"` or `fill="black"`. In dark mode, icons are invisible (black on dark background) or show the wrong color for the context.

**Prevention:** Use icon libraries that expose `currentColor` (Heroicons, Lucide React, Phosphor Icons). Control color via `text-*` Tailwind classes on the parent. Never hardcode fill colors in SVGs.

**Phase:** Phase 1 (Foundation) — pick the icon library and establish the pattern.

---

### Pitfall m-3: Scrollbar Inconsistency in Dark Mode

**What goes wrong:** Native browser scrollbars (especially on Windows / Chromium) appear in light colors against dark backgrounds. The YAML editor's scrollbar, the chat history scrollbar, and the sidebar nav scrollbar look wrong.

**Prevention:** Add custom scrollbar styles in `globals.css`:
```css
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #374151; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #4b5563; }
```

**Phase:** Phase 1 (Foundation).

---

### Pitfall m-4: Tailwind Class Purging Removing Dynamic Classes

**What goes wrong:** Dynamically constructing Tailwind class names with string concatenation (e.g., `` `bg-${color}-500` ``) causes the purge step to remove those classes from the production build. Components render with missing styles.

**Prevention:** Use complete class names in source code. Never interpolate Tailwind utility names. Use a `cn()` helper with `clsx`/`tailwind-merge` to merge complete class strings conditionally.

**Phase:** Any phase — catch in code review if it appears.

---

### Pitfall m-5: Monaco Bundle Adding 2MB+ to Initial Load

**What goes wrong:** Even with `next/dynamic` and `ssr: false`, Monaco loads all language workers on first render, including workers for languages the app does not use. First load of the editor page takes 5-10 seconds.

**Why it matters for a prototype:** Stakeholder demos over slow connections fail. The first impression of the most important feature (the editor) is a long blank panel.

**Prevention:**
- Use `@monaco-editor/react` which handles worker configuration automatically.
- Consider `CodeMirror 6` (`@uiw/react-codemirror`) as an alternative — ~80KB vs ~2MB. For a prototype where VSCode-fidelity is not required, CodeMirror 6 delivers 90% of the UX at 4% of the bundle cost.
- If Monaco is kept, configure `MonacoEnvironment` to only load the YAML and JSON workers.

**Phase:** Phase 2 (Agent Editor) — make the explicit editor library choice before implementation.

---

### Pitfall m-6: Lack of Route-Level Loading States

**What goes wrong:** Mock data that fetches asynchronously (even with artificial delays) has no loading state between route transitions. Content pops in abruptly or the navigation link appears unresponsive.

**Prevention:** Add `loading.tsx` files for routes that simulate async data fetching. A skeleton version of the page is shown during the transition. This is also required to make the trace panel's progressive reveal feel natural.

**Phase:** Phase 1 or at the start of each feature phase.

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| Phase 1: Foundation/Layout | FOUC on dark mode; no semantic color tokens; no global state store; no mock data module | Set `dark` class on `<html>` in layout; define Tailwind tokens; install Zustand; create `/lib/mock/` before any page |
| Phase 2: Agent Editor | Monaco SSR crash; editor height collapse; no YAML validation; two-way sync bug; bundle size | Use `next/dynamic ssr:false`; explicit height container; parse with `js-yaml` on change; treat store as source of truth |
| Phase 3: MCP Servers | No status states; missing empty state for tools; array index keys | Design all status variants (connected/error/offline) upfront; write empty state component first |
| Phase 4: Playground | No simulated latency; trace not correlated with conversation; chat UX feels static | Add artificial delays + streaming effect; design trace events to match mock conversation script |
| Phase 5: Templates | Placeholder template names/descriptions; no filtering; no preview before creating | Use realistic domain templates (Support, Sales, HR, Finance); add tag filter from day one; show agent YAML preview before "Use template" |
| All phases | `"use client"` placed too high; `key` on index; SVG fill hardcoded | Enforce at code review: boundary as low as possible, stable IDs, `currentColor` for icons |

---

## Sources

- Next.js App Router documentation — dynamic imports, Server/Client Component boundary design
- Monaco Editor GitHub issues — SSR handling, bundle configuration
- Tailwind CSS documentation — `darkMode` configuration, JIT purge behavior
- CodeMirror 6 documentation — React integration, language pack setup
- `js-yaml` npm package — YAML parsing API
- Community post-mortems on AI builder UI prototypes (v0.dev, Retool, Langflow source)
- Zustand documentation — cross-route state persistence with `persist` middleware
