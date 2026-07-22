import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { SidebarProvider } from '@/components/ui/sidebar'

// Mock next/navigation — pathname controls active-route detection
vi.mock('next/navigation', () => ({
  usePathname: vi.fn(),
}))

// Mock useIsMobile — jsdom doesn't implement window.matchMedia
vi.mock('@/hooks/use-mobile', () => ({
  useIsMobile: () => false,
}))

import { usePathname } from 'next/navigation'

function renderSidebar() {
  return render(
    <SidebarProvider>
      <AppSidebar />
    </SidebarProvider>
  )
}

describe('AppSidebar', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('renders all nav labels', () => {
    vi.mocked(usePathname).mockReturnValue('/')
    renderSidebar()
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Agent Builder')).toBeInTheDocument()
    expect(screen.getByText('MCP Servers')).toBeInTheDocument()
    expect(screen.getByText('Guardrails Hub')).toBeInTheDocument()
    expect(screen.getByText('Playground')).toBeInTheDocument()
    expect(screen.queryByText('Concierge')).not.toBeInTheDocument()
  })

  it('marks Dashboard active (aria-current="page") when pathname is "/" and no other item is active', () => {
    vi.mocked(usePathname).mockReturnValue('/')
    renderSidebar()
    const activeItems = document.querySelectorAll('[aria-current="page"]')
    expect(activeItems).toHaveLength(1)
    expect(activeItems[0]).toHaveTextContent('Dashboard')
  })

  it('marks Agent Builder active and Dashboard inactive when pathname is "/agents"', () => {
    vi.mocked(usePathname).mockReturnValue('/agents')
    renderSidebar()
    const activeItems = document.querySelectorAll('[aria-current="page"]')
    expect(activeItems).toHaveLength(1)
    expect(activeItems[0]).toHaveTextContent('Agent Builder')
    // Dashboard must NOT carry aria-current
    const allAriaCurrentLinks = Array.from(document.querySelectorAll('[aria-current]'))
    const dashboardActive = allAriaCurrentLinks.filter((el) =>
      el.textContent?.includes('Dashboard')
    )
    expect(dashboardActive).toHaveLength(0)
  })
})
