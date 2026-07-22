import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ToolsTable } from '@/components/mcp/tools-table'
import type { McpTool } from '@/types/mcp'

const sampleTools: McpTool[] = [
  {
    name: 'search_files',
    description: 'Search for files matching a pattern',
    parameters: [
      { name: 'pattern', type: 'string', required: true },
      { name: 'limit', type: 'number', required: false },
    ],
  },
  {
    name: 'read_file',
    description: 'Read the contents of a file',
    parameters: [
      { name: 'path', type: 'string', required: true },
    ],
  },
]

describe('ToolsTable', () => {
  it('renders one row per tool showing tool name and description', () => {
    render(<ToolsTable tools={sampleTools} />)
    expect(screen.getByText('search_files')).toBeInTheDocument()
    expect(screen.getByText('Search for files matching a pattern')).toBeInTheDocument()
    expect(screen.getByText('read_file')).toBeInTheDocument()
    expect(screen.getByText('Read the contents of a file')).toBeInTheDocument()
  })

  it("clicking a row's expand toggle reveals a sub-row listing each parameter as name: type", () => {
    render(<ToolsTable tools={sampleTools} />)
    const expandButton = screen.getByLabelText('Expand search_files parameters')
    fireEvent.click(expandButton)
    expect(screen.getByText('pattern: string')).toBeInTheDocument()
    expect(screen.getByText('limit: number')).toBeInTheDocument()
  })

  it("a required parameter renders a 'required' badge; a non-required one does not", () => {
    render(<ToolsTable tools={sampleTools} />)
    const expandButton = screen.getByLabelText('Expand search_files parameters')
    fireEvent.click(expandButton)
    // 'pattern' is required, should have a 'required' badge
    const requiredBadges = screen.getAllByText('required')
    expect(requiredBadges.length).toBeGreaterThanOrEqual(1)
    // 'limit' is not required — there should be exactly 1 'required' badge for search_files
    expect(requiredBadges).toHaveLength(1)
  })

  it('clicking the toggle again collapses the sub-row', () => {
    render(<ToolsTable tools={sampleTools} />)
    const expandButton = screen.getByLabelText('Expand search_files parameters')
    fireEvent.click(expandButton)
    expect(screen.getByText('pattern: string')).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('Collapse search_files parameters'))
    expect(screen.queryByText('pattern: string')).not.toBeInTheDocument()
  })

  it("with tools: [] renders the empty-state copy 'No tools discovered yet'", () => {
    render(<ToolsTable tools={[]} />)
    expect(screen.getByText('No tools discovered yet')).toBeInTheDocument()
  })
})
