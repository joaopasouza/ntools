---
slug: base-ui-nativebutton-agentcard
status: resolved
trigger: "Base UI nativeButton warning em AgentCard quando renderiza Button como Link"
created: 2026-07-18
updated: 2026-07-18
---

# Debug Session: base-ui-nativebutton-agentcard

## Symptoms

- **Expected:** Sem warnings no console do browser
- **Actual:** Warning Base UI: "A component that acts as a button expected a native <button> because the `nativeButton` prop is true"
- **Where:** AgentCard (dashboard) e AgentEditorClient (back button)
- **When:** Aparece no browser real (não apenas em jsdom) desde a implementação da fase 02

## Current Focus

```yaml
hypothesis: "Button com render={<Link>} viola nativeButton=true (padrão Base UI). Um link de navegação deve ser <a>, não <button>."
root_cause_confirmed: true
next_action: "Substituir Button render={<Link>} por Link com buttonVariants styling em ambos os arquivos"
```

## Root Cause

`ButtonPrimitive` do Base UI tem `nativeButton: true` por padrão, o que força o uso de `<button>` nativo. Ao passar `render={<Link>}` (que renderiza `<a>`), o Base UI avisa que a semântica de botão está sendo violada.

A solução correta semanticamente é usar `<Link className={buttonVariants({...})}>` diretamente — links de navegação devem ser `<a>`, não `<button>`.

## Files Affected

- `src/components/dashboard/agent-card.tsx` — Edit link (linha 52)
- `src/components/editor/agent-editor-client.tsx` — Back button (linha 206)

## Resolution

- root_cause: "Button com render={<Link>} usa <a> onde Base UI espera <button> nativo"
- fix: "Substituir por Link com buttonVariants em ambos os locais"
- verification: "npm test + zero warnings no browser"
- files_changed: ["agent-card.tsx", "agent-editor-client.tsx"]
