import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Agent Platform',
  description: 'Agent Platform — create, configure, and operate conversational agents',
}

// Root RSC layout — no use-client directive.
// ThemeProvider is a Client Component internally but can be composed from RSC.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // suppressHydrationWarning must be on <html> (NOT <body>).
    // next-themes sets class="dark" on <html> before paint —
    // placing it on <body> causes a hydration mismatch (pitfall 3 in RESEARCH.md).
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="antialiased">
        {/*
          ThemeProvider config for SHELL-03 (no FOUC):
          - forcedTheme="dark"  → always dark, no toggle needed in this prototype
          - attribute="class"   → next-themes adds class="dark" to <html>
          - disableTransitionOnChange → prevents animated flash on hydration
        */}
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          {children}
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}
