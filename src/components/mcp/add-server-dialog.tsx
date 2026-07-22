'use client'
// src/components/mcp/add-server-dialog.tsx
// Dialog "Add MCP Server" (D-03/D-07/D-08).
// Estado local do formulário em useState — NUNCA Zustand (Anti-Pattern/Pitfall 3).
// Usa render prop API do Base UI (@base-ui/react/dialog) — não asChild.
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useMcpStore } from '@/stores/use-mcp-store'
import type { McpServerType } from '@/types/mcp'

interface FormErrors {
  name?: string
  endpoint?: string
}

export function AddServerDialog() {
  const addServer = useMcpStore((s) => s.addServer)

  // Estado local do formulário — padrão agent-editor-client.tsx
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [endpoint, setEndpoint] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<McpServerType>('http')
  const [errors, setErrors] = useState<FormErrors>({})

  function resetForm() {
    setName('')
    setEndpoint('')
    setDescription('')
    setType('http')
    setErrors({})
  }

  function handleSubmit() {
    const newErrors: FormErrors = {}

    if (!name.trim()) {
      newErrors.name = 'Server name is required'
    }
    if (!endpoint.trim()) {
      newErrors.endpoint = 'Endpoint or command is required'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    // Submit válido: adicionar ao store com status 'connecting' e tools [] (D-08)
    addServer({
      id: crypto.randomUUID(),
      name: name.trim(),
      endpoint: endpoint.trim(),
      description: description.trim() || undefined,
      type,
      status: 'connecting',
      tools: [],
      connectedAgents: [],
    })

    setOpen(false)
    resetForm()
    toast.success('Server added and connecting')
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) resetForm() }}>
      <DialogTrigger render={<Button />}>+ Add Server</DialogTrigger>

      <DialogContent className="max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Add MCP Server</DialogTitle>
          <DialogDescription>
            Register a new MCP server. It will start in Connecting status while tools are
            discovered.
          </DialogDescription>
        </DialogHeader>

        {/* Form fields top-to-bottom (D-07): Name, Endpoint, Description, Type */}
        <div className="flex flex-col gap-4">
          {/* Name — obrigatório */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="server-name">Name</Label>
            <Input
              id="server-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
              }}
              placeholder="My MCP Server"
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Endpoint / Command — obrigatório */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="server-endpoint">Endpoint / Command</Label>
            <Input
              id="server-endpoint"
              value={endpoint}
              onChange={(e) => {
                setEndpoint(e.target.value)
                if (errors.endpoint) setErrors((prev) => ({ ...prev, endpoint: undefined }))
              }}
              placeholder="https://... or /path/to/server"
            />
            {errors.endpoint && (
              <p className="text-xs text-destructive">{errors.endpoint}</p>
            )}
          </div>

          {/* Description — opcional */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="server-description">Description</Label>
            <Textarea
              id="server-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What does this server do?"
            />
          </div>

          {/* Type — HTTP ou STDIO (D-07) */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="server-type">Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as McpServerType)}>
              <SelectTrigger id="server-type" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="http">HTTP</SelectItem>
                <SelectItem value="stdio">STDIO</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          {/* Discard: DialogClose com render prop (Base UI, não asChild) */}
          <DialogClose
            render={<Button variant="outline" />}
            onClick={resetForm}
          >
            Discard
          </DialogClose>
          <Button onClick={handleSubmit}>Add Server</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
