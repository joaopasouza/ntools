import { Suspense } from 'react'
import PlaygroundClient from '@/components/playground/playground-client'

export default function PlaygroundPage() {
  return (
    <Suspense fallback={<div className="h-full bg-background" />}>
      <PlaygroundClient />
    </Suspense>
  )
}
