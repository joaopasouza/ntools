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
    <Sidebar collapsible="none" className="w-60 h-screen sticky top-0 border-r border-border">
      <SidebarHeader>
        <div className="flex h-14 items-center px-4">
          <span className="text-sm font-semibold text-foreground">ntools</span>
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
