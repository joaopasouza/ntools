// src/lib/editor/yaml-parser.ts — NO "use client" (pure module, no browser APIs)
// Security: uses js-yaml DEFAULT_SCHEMA only (safe — no !!js/function execution)
// See RESEARCH Security Domain: never pass yaml.FULL_SCHEMA on user input (T-02-01)
import * as yaml from 'js-yaml'
import type { Agent } from '@/types/agent'

export type EditorMode = 'yaml' | 'json'

export type ParseResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; error: string }

export type ConvertResult =
  | { ok: true; value: string }
  | { ok: false; error: string }

/**
 * parseYaml — safely parses a YAML string into a plain object.
 *
 * Pitfall 4 guard: yaml.load('') returns undefined (not an object and not an error).
 * Treating empty/whitespace as { ok: true, data: {} } aligns with the editor's
 * "blank editor is a valid starting state" semantic (RESEARCH Pitfall 4).
 *
 * Non-object results (arrays, scalars) are rejected with a clear message because
 * agent configs must be key-value maps, never sequences or bare scalars.
 */
export function parseYaml(content: string): ParseResult {
  try {
    if (!content.trim()) {
      return { ok: true, data: {} }
    }
    // DEFAULT_SCHEMA is safe — no !!js/function or !!js/undefined (T-02-01)
    const parsed = yaml.load(content)
    if (parsed === null || parsed === undefined) {
      return { ok: true, data: {} }
    }
    if (typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        ok: false,
        error: 'YAML deve ser um objeto (chave: valor), não um array ou escalar',
      }
    }
    return { ok: true, data: parsed as Record<string, unknown> }
  } catch (e) {
    return { ok: false, error: (e as yaml.YAMLException).message ?? String(e) }
  }
}

/**
 * convertContent — converts editor content between YAML and JSON modes.
 *
 * YAML→JSON: yaml.load() → JSON.stringify(parsed, null, 2)
 * JSON→YAML: JSON.parse() → yaml.dump()
 * Same mode: returns content unchanged (no transformation needed)
 *
 * On any parse failure returns { ok: false, error } — caller preserves
 * current editor content and shows the error banner (D-10).
 */
export function convertContent(
  content: string,
  from: EditorMode,
  to: EditorMode
): ConvertResult {
  try {
    if (from === to) {
      return { ok: true, value: content }
    }
    if (from === 'yaml' && to === 'json') {
      const parsed = yaml.load(content)
      // Guard: yaml.load('') returns undefined — JSON.stringify(undefined) also returns
      // undefined (not a string), which would crash the CodeMirror value prop (CR-02).
      if (parsed === null || parsed === undefined) {
        return { ok: true, value: '{}' }
      }
      // Reject arrays and scalars — agent configs must be key-value maps (IN-02).
      if (typeof parsed !== 'object' || Array.isArray(parsed)) {
        return {
          ok: false,
          error: 'YAML deve ser um objeto (chave: valor), não um array ou escalar',
        }
      }
      return { ok: true, value: JSON.stringify(parsed, null, 2) }
    }
    if (from === 'json' && to === 'yaml') {
      const parsed = JSON.parse(content)
      return { ok: true, value: yaml.dump(parsed) }
    }
    // Exhaustive: EditorMode only has 'yaml' | 'json'
    return { ok: true, value: content }
  } catch (e) {
    return { ok: false, error: (e as Error).message ?? String(e) }
  }
}

/**
 * agentToYaml — serializes an Agent's editable fields to YAML for dirty comparison
 * and initial editor load.
 *
 * Strips id and createdAt — these are not user-editable and must not appear in the
 * editor (they are set by the platform, not the developer).
 */
export function agentToYaml(agent: Partial<Agent>): string {
  const { id: _id, createdAt: _createdAt, ...editableFields } = agent as Agent
  return yaml.dump(editableFields)
}
