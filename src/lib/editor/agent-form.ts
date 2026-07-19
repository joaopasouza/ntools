// src/lib/editor/agent-form.ts — NO "use client" (pure module, no browser APIs)
// Helpers puros para conversão entre form state e campos do tipo Agent.
// Usado pelo AgentEditorClient (Plano 02) — não tem dependência de React.
import type { Agent, AgentStatus } from '@/types/agent'

/**
 * AgentFormValues — shape do estado local do formulário de edição/criação de agente.
 * Todos os campos são strings para compatibilidade direta com inputs HTML.
 * A conversão para o tipo Agent é feita via formToAgentFields().
 */
export interface AgentFormValues {
  name: string
  model: string
  systemPrompt: string
  userPrompt: string
  toolsInput: string
  status: AgentStatus
}

/**
 * inputToTools — converte string separada por vírgula em array de strings.
 * Realiza trim em cada item e filtra strings vazias.
 *
 * Exemplos:
 *   inputToTools("a, b ,,c") → ["a","b","c"]
 *   inputToTools("") → []
 */
export function inputToTools(input: string): string[] {
  return input.split(',').map((s) => s.trim()).filter(Boolean)
}

/**
 * toolsToInput — converte array de ferramentas em string separada por ", ".
 * Inverso de inputToTools (sem trim — os valores no store já são limpos).
 *
 * Exemplos:
 *   toolsToInput(["a","b"]) → "a, b"
 *   toolsToInput([]) → ""
 */
export function toolsToInput(tools: string[]): string {
  return tools.join(', ')
}

/**
 * formToAgentFields — converte AgentFormValues nos campos editáveis do tipo Agent.
 * Exclui id e createdAt (campos de plataforma, não editáveis pelo usuário).
 * Converte toolsInput (string CSV) para tools (string[]) via inputToTools().
 */
export function formToAgentFields(
  values: AgentFormValues
): Pick<Agent, 'name' | 'model' | 'systemPrompt' | 'userPrompt' | 'tools' | 'status'> {
  return {
    name: values.name,
    model: values.model,
    systemPrompt: values.systemPrompt,
    userPrompt: values.userPrompt,
    tools: inputToTools(values.toolsInput),
    status: values.status,
  }
}

/**
 * computeFormIsDirty — determina se o formulário tem alterações não salvas.
 *
 * Modo criação (savedAgent = null):
 *   Retorna true quando name.trim().length > 0 (o usuário começou a preencher).
 *
 * Modo edição (savedAgent fornecido):
 *   Compara os campos editáveis do form com os campos do agente salvo via JSON.stringify.
 *   userPrompt ausente no agente salvo é tratado como '' (campo opcional com default vazio).
 */
export function computeFormIsDirty(
  values: AgentFormValues,
  savedAgent: Agent | null
): boolean {
  if (savedAgent === null) {
    return values.name.trim().length > 0
  }

  const current = formToAgentFields(values)
  const saved = {
    name: savedAgent.name,
    model: savedAgent.model,
    systemPrompt: savedAgent.systemPrompt,
    userPrompt: savedAgent.userPrompt ?? '',
    tools: savedAgent.tools,
    status: savedAgent.status,
  }

  return JSON.stringify(current) !== JSON.stringify(saved)
}
