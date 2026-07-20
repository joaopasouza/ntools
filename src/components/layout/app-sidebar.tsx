'use client'

import { BookOpen, Bot, LayoutDashboard, Play, Server } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'

const navItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Agent Editor', href: '/agents', icon: Bot },
  { label: 'Playground', href: '/playground', icon: Play },
  { label: 'MCP Servers', href: '/mcp', icon: Server },
  { label: 'Concierge', href: '/concierge', icon: BookOpen },
] as const

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 p-0 border-b border-border">
        <div className="flex h-full items-center gap-2.5 px-3 group-data-[collapsible=icon]:justify-center">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-sm">
            <Bot size={15} aria-hidden />
          </div>
          <div className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-semibold text-foreground">Agent Platform</span>
            <span className="text-xs text-muted-foreground">v0.1.0</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Main navigation">
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Platform
            </SidebarGroupLabel>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive =
                  item.href === '/' ? pathname === item.href : pathname.startsWith(item.href)
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={
                        <Link href={item.href} aria-current={isActive ? 'page' : undefined} />
                      }
                      isActive={isActive}
                      className={
                        isActive
                          ? 'h-10 gap-2 bg-blue-500/8 text-foreground font-semibold border-l-[3px] border-blue-500 rounded-l-none transition-colors duration-150'
                          : 'h-10 gap-2 text-muted-foreground hover:bg-white/4 transition-colors duration-150'
                      }
                    >
                      <item.icon size={16} aria-hidden={true} className="shrink-0" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        </nav>
      </SidebarContent>
    </Sidebar>
  )
}
