import { Plus } from 'lucide-react'
import { AgentGrid } from '@/components/dashboard/agent-grid'
import { MockDataBootstrap } from '@/components/dashboard/mock-data-bootstrap'
import { Button } from '@/components/ui/button'

export default function DashboardPage() {
  return (
    <>
      <MockDataBootstrap />
      <div className="px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
          <Button className="bg-blue-500 hover:bg-blue-600 text-white">
            <Plus size={16} aria-hidden="true" />
            Create Agent
          </Button>
        </div>
        <AgentGrid />
      </div>
    </>
  )
}
