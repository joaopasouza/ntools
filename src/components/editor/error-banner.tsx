'use client'
// src/components/editor/error-banner.tsx
// Conditional parse-error banner for the agent editor.
// Returns null when no error — keeps layout stable (no space reserved).
// Uses destructive design tokens per UI-SPEC Pattern 4.
import { AlertCircle } from 'lucide-react'

interface ErrorBannerProps {
  message: string | null
}

export function ErrorBanner({ message }: ErrorBannerProps) {
  // Falsy guard: null, empty string, or undefined → render nothing
  if (!message) return null

  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive min-h-[40px]"
    >
      {/* aria-hidden: decorative icon, message text conveys the error (UI-SPEC Pattern 4) */}
      <AlertCircle
        size={16}
        className="mt-0.5 shrink-0 text-destructive"
        aria-hidden="true"
      />
      <span className="break-words">{message}</span>
    </div>
  )
}
