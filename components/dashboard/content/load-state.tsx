"use client"

import { Button } from "@/components/ui/button"

export function ContentLoading({ label }: { label: string }) {
  return (
    <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
      {label}
    </p>
  )
}

export function ContentLoadError({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">
      <p>{message}</p>
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
