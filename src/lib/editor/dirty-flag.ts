// src/lib/editor/dirty-flag.ts — NO "use client" (pure module, no browser APIs)
import * as yaml from 'js-yaml'
import { agentToYaml } from './yaml-parser'
import type { EditorMode } from './yaml-parser'
import type { Agent } from '@/types/agent'

/**
 * computeIsDirty — compares editor content against the saved agent YAML to
 * determine whether there are unsaved changes.
 *
 * YAML mode: raw string comparison (editorValue !== savedYaml).
 * JSON mode: normalize both sides to JS objects via JSON.parse / yaml.load,
 *   then compare by JSON.stringify. This avoids false positives from
 *   whitespace/formatting differences between JSON and YAML representations.
 *
 * Parse errors always return true — invalid content is treated as "dirty"
 * because it cannot equal the saved (valid) state (RESEARCH Pattern 6).
 */
export function computeIsDirty(
  editorValue: string,
  savedYaml: string,
  mode: EditorMode
): boolean {
  try {
    if (mode === 'yaml') {
      return editorValue !== savedYaml
    }
    // JSON mode: compare deserialized objects
    const currentObj = JSON.parse(editorValue)
    const savedObj = yaml.load(savedYaml)
    return JSON.stringify(currentObj) !== JSON.stringify(savedObj)
  } catch {
    // Any parse error (invalid YAML or JSON) is treated as dirty
    return true
  }
}

/**
 * computeIsDirtyFromAgent — convenience wrapper that serializes a saved Agent
 * via agentToYaml before delegating to computeIsDirty.
 *
 * Use this in components that hold the Agent object from the store, instead
 * of calling agentToYaml manually before the dirty comparison.
 */
export function computeIsDirtyFromAgent(
  editorValue: string,
  savedAgent: Partial<Agent>,
  mode: EditorMode
): boolean {
  return computeIsDirty(editorValue, agentToYaml(savedAgent), mode)
}
