'use client'
// src/components/mcp/tools-table.tsx
// Tabela de ferramentas MCP com linhas expansíveis para parâmetros (D-06).
// Cada linha usa local useState para controlar expansão — nunca Zustand (padrão TraceStepCard).
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { McpTool } from '@/types/mcp'

interface ToolRowProps {
  tool: McpTool
}

function ToolRow({ tool }: ToolRowProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <TableRow>
        <TableCell className="font-mono text-sm font-medium">{tool.name}</TableCell>
        <TableCell className="text-muted-foreground text-sm">{tool.description}</TableCell>
        <TableCell className="text-right">
          <button
            type="button"
            aria-label={isOpen ? `Collapse ${tool.name} parameters` : `Expand ${tool.name} parameters`}
            onClick={() => setIsOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded p-1 hover:bg-muted/50 transition-colors"
          >
            <ChevronDown
              size={16}
              className={cn(
                'transition-transform duration-150',
                isOpen && 'rotate-180'
              )}
            />
          </button>
        </TableCell>
      </TableRow>
      {isOpen && (
        <TableRow>
          <TableCell colSpan={3} className="bg-muted/30 py-3 px-4">
            {tool.parameters.length === 0 ? (
              <p className="text-xs text-muted-foreground">No parameters</p>
            ) : (
              <ul className="space-y-1.5">
                {tool.parameters.map((p) => (
                  <li key={p.name} className="flex items-center gap-2">
                    <span className="font-mono text-xs">
                      {p.name}: {p.type}
                    </span>
                    {p.required && (
                      <Badge className="bg-orange-500/15 text-orange-500 hover:bg-orange-500/15 text-xs px-1.5 py-0">
                        required
                      </Badge>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </TableCell>
        </TableRow>
      )}
    </>
  )
}

interface ToolsTableProps {
  tools: McpTool[]
}

export function ToolsTable({ tools }: ToolsTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Description</TableHead>
          <TableHead className="w-10">Params</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tools.length === 0 ? (
          <TableRow>
            <TableCell colSpan={3} className="text-center text-muted-foreground py-6">
              No tools discovered yet
            </TableCell>
          </TableRow>
        ) : (
          tools.map((tool, i) => <ToolRow key={`${tool.name}-${i}`} tool={tool} />)
        )}
      </TableBody>
    </Table>
  )
}
