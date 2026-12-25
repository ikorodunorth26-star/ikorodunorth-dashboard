"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"

import { PageDocumentShell } from "@/components/dashboard/content/page-document-shell"
import { RepeatableList } from "@/components/dashboard/content/repeatable-list"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  ApiError,
  getPage,
  saveReturnPath,
  updatePage,
  type ContentStatus,
  type SitePageKey,
} from "@/lib"
import { asRecord, asString } from "@/lib/page-content"
import type { CategoryDefault } from "@/lib/listing-defaults"
import { confirmPublishSave, isUnstoredPage, savedForWebsite } from "@/lib/cms"
import { showNotification } from "@/lib/showNotification"

type CopyField = {
  key: string
  label: string
  fallback: string
}

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

function readCategories(
  value: unknown,
  fallback: CategoryDefault[]
): CategoryDefault[] {
  if (!Array.isArray(value) || value.length === 0) return fallback
  return value.map((item) => {
    const category = asRecord(item)
    return {
      label: asString(category.label),
      value: asString(category.value),
    }
  })
}

export function PageIntroView({
  pageKey,
  heading,
  blurb,
  publicPath,
  defaultLabel,
  defaultTitle,
  defaultDescription,
  defaultCategories,
  copyFields,
}: {
  pageKey: SitePageKey | string
  heading: string
  blurb: string
  publicPath: string
  defaultLabel: string
  defaultTitle: string
  defaultDescription: string
  defaultCategories?: CategoryDefault[]
  copyFields?: CopyField[]
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [label, setLabel] = useState(defaultLabel)
  const [title, setTitle] = useState(defaultTitle)
  const [description, setDescription] = useState(defaultDescription)
  const [status, setStatus] = useState<ContentStatus>("DRAFT")
  const [loadedStatus, setLoadedStatus] = useState<ContentStatus | null>(null)
  const [content, setContent] = useState<Record<string, unknown>>({})
  const [categories, setCategories] = useState<CategoryDefault[]>(
    defaultCategories ?? []
  )
  const [copy, setCopy] = useState<Record<string, string>>(() =>
    Object.fromEntries((copyFields ?? []).map((field) => [field.key, field.fallback]))
  )

  const load = useCallback(() => {
    setLoading(true)
    setLoadError("")
    getPage(pageKey)
      .then((result) => {
        const page = result.page
        const nextContent =
          page.content && typeof page.content === "object" && !Array.isArray(page.content)
            ? { ...(page.content as Record<string, unknown>) }
            : {}
        setLabel(page.label || defaultLabel)
        setTitle(page.title || defaultTitle)
        setDescription(page.description || defaultDescription)
        setStatus(page.status)
        setLoadedStatus(page.status)
        setContent(nextContent)
        if (defaultCategories) {
          setCategories(readCategories(nextContent.categories, defaultCategories))
        }
        if (copyFields) {
          setCopy(
            Object.fromEntries(
              copyFields.map((field) => [
                field.key,
                asString(nextContent[field.key], field.fallback),
              ])
            )
          )
        }
        setLoadError("")
      })
      .catch((caught: unknown) => {
        if (caught instanceof ApiError && caught.statusCode === 401) {
          saveReturnPath()
          router.replace("/auth/signin")
          return
        }
        setLabel(defaultLabel)
        setTitle(defaultTitle)
        setDescription(defaultDescription)
        setContent({})
        if (defaultCategories) setCategories(defaultCategories)
        if (copyFields) {
          setCopy(
            Object.fromEntries(copyFields.map((field) => [field.key, field.fallback]))
          )
        }
        if (isUnstoredPage(caught)) {
          setLoadError("")
          return
        }
        setLoadError(failure(caught))
      })
      .finally(() => setLoading(false))
  }, [copyFields, defaultCategories, defaultDescription, defaultLabel, defaultTitle, pageKey, router])

  useEffect(() => {
    void load()
  }, [load])

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!confirmPublishSave(loadedStatus, status)) return
    setSaving(true)
    try {
      const nextContent = { ...content }
      if (defaultCategories) {
        nextContent.categories = categories
          .map((category) => ({
            label: category.label.trim(),
            value: category.value.trim(),
          }))
          .filter((category) => category.label || category.value)
      }
      if (copyFields) {
        for (const field of copyFields) {
          nextContent[field.key] = (copy[field.key] ?? field.fallback).trim()
        }
      }
      await updatePage(pageKey, {
        label: label.trim() || defaultLabel,
        title: title.trim() || defaultTitle,
        description: description.trim(),
        status,
        content: nextContent,
      })
      showNotification({
        type: "success",
        message: savedForWebsite(`${heading} saved`),
      })
      setLoadError("")
      load()
    } catch (caught) {
      if (caught instanceof ApiError && caught.statusCode === 401) {
        saveReturnPath()
        router.replace("/auth/signin")
        return
      }
      showNotification({ type: "error", message: failure(caught) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageDocumentShell
        heading={heading}
        blurb={blurb}
        publicPath={publicPath}
        loading={loading}
        loadError={loadError}
        onRetry={load}
        saving={saving}
        status={status}
        onStatusChange={setStatus}
        onSave={(event) => void save(event)}
        label={label}
        onLabelChange={setLabel}
        title={title}
        onTitleChange={setTitle}
        description={description}
        onDescriptionChange={setDescription}
      >
        {copyFields?.length ? (
          <Card>
            <CardHeader>
              <CardTitle>Listing copy</CardTitle>
              <CardDescription>
                Headings, search labels and empty-state messages on this page.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {copyFields.map((field) => (
                <div key={field.key} className="flex flex-col gap-2">
                  <Label>{field.label}</Label>
                  <Input
                    value={copy[field.key] ?? ""}
                    onChange={(event) =>
                      setCopy((current) => ({
                        ...current,
                        [field.key]: event.target.value,
                      }))
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        ) : null}
        {defaultCategories ? (
          <RepeatableList
            title="Category filters"
            description="Buttons visitors use to filter this listing."
            items={categories}
            onChange={setCategories}
            createItem={() => ({ label: "", value: "" })}
            addLabel="Add filter"
            renderItem={(item, _index, update) => (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Label</Label>
                  <Input
                    value={item.label}
                    onChange={(event) => update({ label: event.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Filter value</Label>
                  <Input
                    value={item.value}
                    onChange={(event) => update({ value: event.target.value })}
                  />
                </div>
              </div>
            )}
          />
        ) : null}
      </PageDocumentShell>
    </div>
  )
}
