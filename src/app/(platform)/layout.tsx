// Platform shell layout (RSC) — NO "use client"
// Wraps all platform areas (agents, playground, mcp, concierge) with the shared
// sidebar shell per D-05. Dashboard (plan 01-04) also joins this shell.
// Collapse behaviour is deferred to v2 (UI-SPEC note).

import { AppSidebar } from '@/components/layout/app-sidebar'
import { Topbar } from '@/components/layout/topbar'
import { MockDataBootstrap } from '@/components/dashboard/mock-data-bootstrap'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <MockDataBootstrap />
        <Topbar />
        <div className="flex-1 overflow-y-auto">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
