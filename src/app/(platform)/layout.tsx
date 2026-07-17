// Platform shell layout (RSC) — NO "use client"
// Wraps all platform areas (agents, playground, mcp, concierge) with the shared
// sidebar shell per D-05. Dashboard (plan 01-04) also joins this shell.
// Collapse behaviour is deferred to v2 (UI-SPEC note).

import { AppSidebar } from '@/components/layout/app-sidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <main className="flex-1 overflow-y-auto h-screen">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
