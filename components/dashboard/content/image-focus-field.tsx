"use client"

import { Label } from "@/components/ui/label"
import {
  imageFocusChoices,
  imageFocusClassName,
  imageFocusFromClass,
  type ImageFocusChoice,
} from "@/lib/cms"

export function ImageFocusField({
  id,
  className,
  onClassName,
}: {
  id: string
  className: string
  onClassName: (className: string) => void
}) {
  const choice = imageFocusFromClass(className)

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>Image focus</Label>
      <select
        id={id}
        className="h-10 rounded-md border bg-background px-3 text-sm"
        value={choice}
        onChange={(event) =>
          onClassName(imageFocusClassName(event.target.value as ImageFocusChoice))
        }
      >
        {imageFocusChoices.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <p className="text-xs text-muted-foreground">
        Choose which part of the photograph stays in view.
      </p>
    </div>
  )
}
