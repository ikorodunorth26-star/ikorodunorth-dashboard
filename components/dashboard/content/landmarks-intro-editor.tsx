"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"

import { ContentLoadError, ContentLoading } from "@/components/dashboard/content/load-state"
import { StatusSelect } from "@/components/dashboard/content/status-select"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  ApiError,
  getPage,
  saveReturnPath,
  updatePage,
  type ContentStatus,
} from "@/lib"
import { confirmPublishSave, isMissingPage, savedForWebsite } from "@/lib/cms"
import { showNotification } from "@/lib/showNotification"

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

export function LandmarksIntroEditor() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [label, setLabel] = useState("Places & heritage")
  const [title, setTitle] = useState("Landmarks & Culture")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState<ContentStatus>("DRAFT")
  const [loadedStatus, setLoadedStatus] = useState<ContentStatus | null>(null)
  const [content, setContent] = useState<Record<string, unknown>>({})
  const [error, setError] = useState("")

  const load = useCallback(() => {
    setLoading(true)
    setError("")
    getPage("landmarks")
      .then((result) => {
        const page = result.page
        setLabel(page.label || "Places & heritage")
        setTitle(page.title || "Landmarks & Culture")
        setDescription(page.description)
        setStatus(page.status)
        setLoadedStatus(page.status)
        setContent(
          page.content && typeof page.content === "object" && !Array.isArray(page.content)
            ? { ...(page.content as Record<string, unknown>) }
            : {}
        )
        setError("")
      })
      .catch((caught: unknown) => {
        if (caught instanceof ApiError && caught.statusCode === 401) {
          saveReturnPath()
          router.replace("/auth/signin")
          return
        }
        if (isMissingPage(caught)) {
          setError("")
          return
        }
        setError(failure(caught))
      })
      .finally(() => setLoading(false))
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!confirmPublishSave(loadedStatus, status)) return
    setSaving(true)
    try {
      await updatePage("landmarks", {
        label: label.trim() || "Places & heritage",
        title: title.trim() || "Landmarks & Culture",
        description: description.trim(),
        status,
        content,
      })
      showNotification({
        type: "success",
        message: savedForWebsite("Landmarks introduction saved"),
      })
      load()
    } catch (caught) {
      if (caught instanceof ApiError && caught.statusCode === 401) {
        saveReturnPath()
        router.replace("/auth/signin")
        return
      }
      const message = failure(caught)
      setError(message)
      showNotification({ type: "error", message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Page introduction</CardTitle>
        <CardDescription>
          Small heading, page title and short introduction for the public landmarks page.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <ContentLoading label="Loading introduction" />
        ) : error ? (
          <ContentLoadError message={error} onRetry={load} />
        ) : (
          <form className="flex flex-col gap-4" onSubmit={(event) => void save(event)}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="landmarks-label">Small heading</Label>
              <Input
                id="landmarks-label"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="landmarks-title">Page title</Label>
              <Textarea
                id="landmarks-title"
                rows={2}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="landmarks-description">Short introduction</Label>
              <Textarea
                id="landmarks-description"
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex min-w-40 flex-col gap-2">
                <Label htmlFor="landmarks-status">Status</Label>
                <StatusSelect
                  id="landmarks-status"
                  value={status}
                  onChange={setStatus}
                />
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving" : "Save introduction"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
