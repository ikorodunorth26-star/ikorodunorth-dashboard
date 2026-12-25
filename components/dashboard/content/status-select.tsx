"use client"

import type { ContentStatus } from "@/lib"

export function StatusSelect({
  id,
  value,
  onChange,
}: {
  id?: string
  value: ContentStatus
  onChange: (status: ContentStatus) => void
}) {
  return (
    <select
      id={id}
      value={value}
      className="h-10 rounded-md border bg-background px-3 text-sm"
      onChange={(event) => onChange(event.target.value as ContentStatus)}
    >
      <option value="DRAFT">Draft</option>
      <option value="PUBLISHED">Published</option>
    </select>
  )
}
