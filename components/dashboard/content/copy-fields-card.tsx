"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export type CopyField = {
  key: string
  label: string
  multiline?: boolean
}

export function CopyFieldsCard({
  title,
  description,
  fields,
  values,
  onChange,
}: {
  title: string
  description?: string
  fields: CopyField[]
  values: Record<string, string>
  onChange: (key: string, value: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => (
          <div
            key={field.key}
            className={`flex flex-col gap-2 ${field.multiline ? "md:col-span-2" : ""}`}
          >
            <Label>{field.label}</Label>
            {field.multiline ? (
              <Textarea
                rows={3}
                value={values[field.key] ?? ""}
                onChange={(event) => onChange(field.key, event.target.value)}
              />
            ) : (
              <Input
                value={values[field.key] ?? ""}
                onChange={(event) => onChange(field.key, event.target.value)}
              />
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export function readCopyDefaults<T extends Record<string, string>>(
  stored: unknown,
  fallback: T
): T {
  const record =
    stored && typeof stored === "object" && !Array.isArray(stored)
      ? (stored as Record<string, unknown>)
      : {}
  return Object.fromEntries(
    Object.entries(fallback).map(([key, value]) => [
      key,
      typeof record[key] === "string" && record[key] ? record[key] : value,
    ])
  ) as T
}

export function trimCopy<T extends Record<string, string>>(values: T): T {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, value.trim()])
  ) as T
}
