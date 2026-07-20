import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CodeEditor } from '@/components/editor/code-editor'

describe('CodeEditor', () => {
  it('cm-content tem contenteditable="false" quando readOnly=true', () => {
    const { container } = render(
      <CodeEditor
        value="name: test-agent"
        onChange={() => {}}
        mode="yaml"
        readOnly={true}
      />
    )
    const cmContent = container.querySelector('.cm-content')
    expect(cmContent?.getAttribute('contenteditable')).toBe('false')
  })

  it('cm-content tem contenteditable="true" quando readOnly não é passado (default)', () => {
    const { container } = render(
      <CodeEditor
        value="name: test-agent"
        onChange={() => {}}
        mode="yaml"
      />
    )
    const cmContent = container.querySelector('.cm-content')
    expect(cmContent?.getAttribute('contenteditable')).toBe('true')
  })
})
