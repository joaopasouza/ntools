// Módulo puro — sem "use client". Funções determinísticas sem efeitos colaterais.
import type { Agent, AgentStatus } from '@/types/agent'

/** Paleta de 8 cores Tailwind sólidas para avatares (bg-{color}-600 + text-white). */
export const AVATAR_PALETTE: { bg: string; text: string }[] = [
  { bg: 'bg-blue-600', text: 'text-white' },
  { bg: 'bg-purple-600', text: 'text-white' },
  { bg: 'bg-emerald-600', text: 'text-white' },
  { bg: 'bg-amber-600', text: 'text-white' },
  { bg: 'bg-rose-600', text: 'text-white' },
  { bg: 'bg-cyan-600', text: 'text-white' },
  { bg: 'bg-indigo-600', text: 'text-white' },
  { bg: 'bg-orange-600', text: 'text-white' },
]

/**
 * Retorna as iniciais em maiúsculas a partir do nome do agente.
 * - 2+ palavras → primeira letra de cada uma das 2 primeiras palavras
 * - 1 palavra → primeiros 2 caracteres
 * - vazia/só espaços → "??"
 */
export function getAvatarInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '??'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

/** Hash djb2 simples: produz número positivo a partir de uma string. */
function hashId(id: string): number {
  let hash = 5381
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) + hash) + id.charCodeAt(i)
  }
  return Math.abs(hash)
}

/**
 * Retorna a entrada de paleta determinística para um dado id de agente.
 * Mesmo id → mesmo resultado sempre.
 */
export function getAvatarColor(id: string): { bg: string; text: string } {
  return AVATAR_PALETTE[hashId(id) % AVATAR_PALETTE.length]
}

/**
 * Filtra uma lista de agentes por query de nome e/ou status.
 * - query vazia e statuses vazios → todos os agentes
 * - filtra por nome case-insensitive (includes)
 * - statuses vazio = sem filtro de status
 * - combina filtros via intersecção (AND)
 */
export function filterAgents(
  agents: Agent[],
  query: string,
  statuses: AgentStatus[]
): Agent[] {
  const q = query.trim().toLowerCase()
  return agents.filter((agent) => {
    const matchesQuery = q === '' || agent.name.toLowerCase().includes(q)
    const matchesStatus = statuses.length === 0 || statuses.includes(agent.status)
    return matchesQuery && matchesStatus
  })
}
