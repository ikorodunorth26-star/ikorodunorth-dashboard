"use client"

import { RepeatableList } from "@/components/dashboard/content/repeatable-list"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export type CultureNoteDraft = {
  key: string
  eyebrow: string
  title: string
  paragraphsText: string
}

export function CultureNotesEditor({
  notes,
  onChange,
  description = "Festival and traditional leadership notes.",
}: {
  notes: CultureNoteDraft[]
  onChange: (notes: CultureNoteDraft[]) => void
  description?: string
}) {
  return (
    <RepeatableList
      title="Culture notes"
      description={description}
      items={notes}
      onChange={onChange}
      createItem={() => ({
        key: crypto.randomUUID(),
        eyebrow: "",
        title: "",
        paragraphsText: "",
      })}
      addLabel="Add culture note"
      getKey={(item) => item.key}
      emptyLabel="No culture notes yet."
      renderItem={(item, _index, update) => (
        <div className="flex flex-col gap-3">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label>Small heading</Label>
              <Input
                value={item.eyebrow}
                onChange={(event) => update({ eyebrow: event.target.value })}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Title</Label>
              <Input
                value={item.title}
                onChange={(event) => update({ title: event.target.value })}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Paragraphs</Label>
            <Textarea
              rows={5}
              value={item.paragraphsText}
              onChange={(event) => update({ paragraphsText: event.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              Separate paragraphs with a blank line.
            </p>
          </div>
        </div>
      )}
    />
  )
}

export function readCultureNotes(value: unknown): CultureNoteDraft[] {
  if (!Array.isArray(value)) return []
  return value.map((item, index) => {
    const record =
      item && typeof item === "object" && !Array.isArray(item)
        ? (item as Record<string, unknown>)
        : {}
    const paragraphs = Array.isArray(record.paragraphs)
      ? record.paragraphs.filter((part): part is string => typeof part === "string")
      : []
    return {
      key: `culture-${index}`,
      eyebrow: typeof record.eyebrow === "string" ? record.eyebrow : "",
      title: typeof record.title === "string" ? record.title : "",
      paragraphsText: paragraphs.join("\n\n"),
    }
  })
}

export function writeCultureNotes(notes: CultureNoteDraft[]) {
  return notes
    .map((note) => ({
      eyebrow: note.eyebrow.trim(),
      title: note.title.trim(),
      paragraphs: note.paragraphsText
        .split(/\n\s*\n/)
        .map((part) => part.trim())
        .filter(Boolean),
    }))
    .filter((note) => note.title || note.paragraphs.length)
}
