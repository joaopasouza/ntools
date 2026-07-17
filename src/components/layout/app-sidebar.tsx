'use client'

// AppSidebar — persistent navigation sidebar (SHELL-02)
// Uses usePathname() for active-route detection; each nav item carries
// aria-current="page" when its href matches the current route.
//
// Note: SidebarMenuButton in shadcn v4 uses the base-ui `render` prop pattern
// (not the Radix `asChild` pattern). We pass `render={<a href />}` to render
// the nav items as semantic anchor elements.

import { BookOpen, Bot, LayoutDashboard, Play, Server } from 'lucide-react'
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
                const isActive = pathname === item.href
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      // biome-ignore lint/a11y/useAnchorContent: content is provided via @base-ui/react render prop — children from SidebarMenuButton are merged into the <a> by useRender
                      render={<a href={item.href} aria-current={isActive ? 'page' : undefined} />}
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
