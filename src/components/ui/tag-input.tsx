'use client'
import { useRef, useState, type KeyboardEvent } from 'react'
import { X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface TagInputProps {
  value: string[]
  onChange: (tags: string[]) => void
  placeholder?: string
  inputId?: string
  className?: string
}

export function TagInput({
  value,
  onChange,
  placeholder = 'Add...',
  inputId,
  className,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function addTag(raw: string) {
    const trimmed = raw.trim()
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed])
    }
    setInputValue('')
  }

  function removeTag(index: number) {
    onChange(value.filter((_, i) => i !== index))
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(inputValue)
    } else if (e.key === 'Backspace' && inputValue === '') {
      removeTag(value.length - 1)
    }
  }

  function handleBlur() {
    if (inputValue.trim()) addTag(inputValue)
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-1.5 min-h-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 cursor-text',
        className
      )}
      onClick={() => inputRef.current?.focus()}
    >
      {value.map((tag, i) => (
        <Badge
          key={i}
          variant="secondary"
          className="flex items-center gap-1 pr-1 font-mono text-xs"
        >
          {tag}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); removeTag(i) }}
            className="rounded-sm opacity-60 hover:opacity-100 focus:outline-none"
            aria-label={`Remove ${tag}`}
          >
            <X size={10} aria-hidden />
          </button>
        </Badge>
      ))}
      <input
        ref={inputRef}
        id={inputId}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        placeholder={value.length === 0 ? placeholder : ''}
        className="flex-1 min-w-[8rem] bg-transparent outline-none placeholder:text-muted-foreground"
      />
    </div>
  )
}
