'use client'

import { SidebarTrigger } from '@/components/ui/sidebar'

export function Topbar() {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
      <SidebarTrigger className="-ml-1" />
    </header>
  )
}
