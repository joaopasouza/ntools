'use client'
import { useMemo } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { markdown } from '@codemirror/lang-markdown'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView } from '@codemirror/view'

interface MarkdownEditorProps {
  id?: string
  value: string
  onChange: (val: string) => void
  placeholder?: string
  minHeight?: string
  maxHeight?: string
}

export function MarkdownEditor({
  id,
  value,
  onChange,
  placeholder = 'Write markdown...',
  minHeight = '120px',
  maxHeight = '320px',
}: MarkdownEditorProps) {
  const extensions = useMemo(
    () => [markdown(), EditorView.lineWrapping],
    []
  )

  return (
    <div id={id} className="rounded-md overflow-hidden border border-input text-sm">
      <CodeMirror
        value={value}
        theme={oneDark}
        extensions={extensions}
        placeholder={placeholder}
        basicSetup={{
          lineNumbers: false,
          foldGutter: false,
          bracketMatching: false,
          closeBrackets: false,
          highlightActiveLine: false,
        }}
        style={{ minHeight, maxHeight, overflowY: 'auto' }}
        onChange={onChange}
      />
    </div>
  )
}
