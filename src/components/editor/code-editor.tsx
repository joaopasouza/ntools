'use client'
// src/components/editor/code-editor.tsx
// Thin React wrapper around @uiw/react-codemirror controlled mode.
// Extensions are memoized to prevent CodeMirror from reconfiguring on every
// render (RESEARCH Pitfall 5 — inline array causes editor to flicker every keystroke).
import { useMemo } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { yaml } from '@codemirror/lang-yaml'
import { json } from '@codemirror/lang-json'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView } from '@codemirror/view'
import type { EditorMode } from '@/lib/editor/yaml-parser'

interface CodeEditorProps {
  value: string
  onChange: (val: string) => void
  mode: EditorMode
  readOnly?: boolean
  lineWrapping?: boolean
}

export function CodeEditor({ value, onChange, mode, readOnly = false, lineWrapping = false }: CodeEditorProps) {
  // RESEARCH Pitfall 5: extensions array must be memoized.
  // A new array reference on every render forces CodeMirror to reconfigure,
  // causing visible flicker and performance degradation.
  const extensions = useMemo(() => {
    const lang = mode === 'yaml' ? yaml() : json()
    return lineWrapping ? [lang, EditorView.lineWrapping] : [lang]
  }, [mode, lineWrapping])

  return (
    <CodeMirror
      value={value}
      height="100%"
      theme={oneDark}
      extensions={extensions}
      basicSetup={{
        lineNumbers: true,
        foldGutter: true,
        bracketMatching: true,
        closeBrackets: true,
      }}
      editable={!readOnly}
      onChange={readOnly ? undefined : onChange}
    />
  )
}
