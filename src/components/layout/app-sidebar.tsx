'use client'

import React from 'react'
import { Bot, LayoutDashboard, Play, Server, ShieldCheck } from 'lucide-react'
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

const topItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
] as const

const platformItems = [
  { label: 'Agent Builder', href: '/agents', icon: Bot },
  { label: 'MCP Servers', href: '/mcp', icon: Server },
  { label: 'Guardrails Hub', href: '/guardrails', icon: ShieldCheck },
  { label: 'Playground', href: '/playground', icon: Play },
] as const

function NavItem({ label, href, icon: Icon, pathname }: { label: string; href: string; icon: React.ElementType; pathname: string }) {
  const isActive = href === '/' ? pathname === href : pathname.startsWith(href)
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={<Link href={href} aria-current={isActive ? 'page' : undefined} />}
        isActive={isActive}
        className={
          isActive
            ? 'h-10 gap-2 bg-blue-500/8 text-foreground font-semibold border-l-[3px] border-blue-500 rounded-l-none transition-colors duration-150'
            : 'h-10 gap-2 text-muted-foreground hover:bg-white/4 transition-colors duration-150'
        }
      >
        <Icon size={16} aria-hidden={true} className="shrink-0" />
        <span>{label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 p-0 border-b border-border">
        <Link href="/" className="flex h-full w-full items-center gap-2.5 px-3 group-data-[collapsible=icon]:justify-center cursor-pointer">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-sm">
            <Bot size={15} aria-hidden />
          </div>
          <div className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-semibold text-foreground">Agent Platform</span>
            <span className="text-xs text-muted-foreground">v0.1.0</span>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Main navigation">
          <SidebarGroup>
            <SidebarMenu>
              {topItems.map((item) => (
                <NavItem key={item.href} {...item} pathname={pathname} />
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Platform
            </SidebarGroupLabel>
            <SidebarMenu>
              {platformItems.map((item) => (
                <NavItem key={item.href} {...item} pathname={pathname} />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </nav>
      </SidebarContent>
    </Sidebar>
  )
}
