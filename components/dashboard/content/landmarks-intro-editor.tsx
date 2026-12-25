"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"

import {
  CultureNotesEditor,
  readCultureNotes,
  writeCultureNotes,
  type CultureNoteDraft,
} from "@/components/dashboard/content/culture-notes-editor"
import { ContentLoadError, ContentLoading } from "@/components/dashboard/content/load-state"
import { RepeatableList } from "@/components/dashboard/content/repeatable-list"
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
import { asRecord, asString } from "@/lib/page-content"
import { showNotification } from "@/lib/showNotification"

type GroupDraft = { key: string; label: string; value: string }

const defaultGroups: GroupDraft[] = [
  { key: "all", label: "All places", value: "all" },
  { key: "administration", label: "Council", value: "administration" },
  { key: "learning", label: "Learning", value: "learning" },
  { key: "industry", label: "Industry", value: "industry" },
  { key: "tradition", label: "Culture", value: "tradition" },
  { key: "movement", label: "Routes", value: "movement" },
  { key: "community", label: "Community", value: "community" },
]

const defaultNotes: CultureNoteDraft[] = [
  {
    key: "culture-0",
    eyebrow: "Annual festival",
    title: "Eweye Day",
    paragraphsText:
      "Eweye Day is the annual celebration of Isiu, held to strengthen unity and community development. The council names it as the LCDA’s principal cultural event.\n\nThe 2024 festival opened at the Eweye’s palace and ran through a cultural day, a market and artisans’ day, education programmes, football, a ram competition, free healthcare, sanitation and a grand finale.",
  },
  {
    key: "culture-1",
    eyebrow: "Traditional leadership",
    title: "The Eweye and the Baales",
    paragraphsText:
      "Traditional institutions sit alongside the council. Oba David Kayode Raji (Olupejobi II), the Eweye of Isiu, keeps the customs of the headquarters town.\n\nBaales and community leaders carry the same duty in the other wards. The council records more than 300 community development associations and 10 joint associations across those places.",
  },
]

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
  const [listEyebrow, setListEyebrow] = useState("Landmarks")
  const [listTitle, setListTitle] = useState("Places residents know by name.")
  const [cultureEyebrow, setCultureEyebrow] = useState("Culture")
  const [cultureTitle, setCultureTitle] = useState("Customs still kept in the wards.")
  const [groups, setGroups] = useState<GroupDraft[]>(defaultGroups)
  const [notes, setNotes] = useState<CultureNoteDraft[]>(defaultNotes)
  const [error, setError] = useState("")

  const load = useCallback(() => {
    setLoading(true)
    setError("")
    getPage("landmarks")
      .then((result) => {
        const page = result.page
        const pageContent = asRecord(page.content)
        setLabel(page.label || "Places & heritage")
        setTitle(page.title || "Landmarks & Culture")
        setDescription(page.description)
        setStatus(page.status)
        setLoadedStatus(page.status)
        setContent(pageContent)
        setListEyebrow(asString(pageContent.listEyebrow, "Landmarks"))
        setListTitle(asString(pageContent.listTitle, "Places residents know by name."))
        setCultureEyebrow(asString(pageContent.cultureEyebrow, "Culture"))
        setCultureTitle(
          asString(pageContent.cultureTitle, "Customs still kept in the wards.")
        )
        const storedGroups = Array.isArray(pageContent.groups) ? pageContent.groups : []
        setGroups(
          storedGroups.length
            ? storedGroups.map((item, index) => {
                const group = asRecord(item)
                return {
                  key: `group-${index}`,
                  label: asString(group.label),
                  value: asString(group.value),
                }
              })
            : defaultGroups
        )
        const storedNotes = readCultureNotes(pageContent.cultureNotes)
        setNotes(storedNotes.length ? storedNotes : defaultNotes)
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

  async function save(event?: FormEvent) {
    event?.preventDefault()
    if (!confirmPublishSave(loadedStatus, status)) return
    setSaving(true)
    try {
      await updatePage("landmarks", {
        label: label.trim() || "Places & heritage",
        title: title.trim() || "Landmarks & Culture",
        description: description.trim(),
        status,
        content: {
          ...content,
          listEyebrow: listEyebrow.trim(),
          listTitle: listTitle.trim(),
          cultureEyebrow: cultureEyebrow.trim(),
          cultureTitle: cultureTitle.trim(),
          groups: groups
            .map((group) => ({
              label: group.label.trim(),
              value: group.value.trim(),
            }))
            .filter((group) => group.label || group.value),
          cultureNotes: writeCultureNotes(notes),
        },
      })
      showNotification({
        type: "success",
        message: savedForWebsite("Landmarks page saved"),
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
    <div className="flex flex-col gap-4">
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
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="landmarks-list-eyebrow">Places small heading</Label>
                  <Input
                    id="landmarks-list-eyebrow"
                    value={listEyebrow}
                    onChange={(event) => setListEyebrow(event.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="landmarks-list-title">Places heading</Label>
                  <Input
                    id="landmarks-list-title"
                    value={listTitle}
                    onChange={(event) => setListTitle(event.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="landmarks-culture-eyebrow">Culture small heading</Label>
                  <Input
                    id="landmarks-culture-eyebrow"
                    value={cultureEyebrow}
                    onChange={(event) => setCultureEyebrow(event.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="landmarks-culture-title">Culture heading</Label>
                  <Input
                    id="landmarks-culture-title"
                    value={cultureTitle}
                    onChange={(event) => setCultureTitle(event.target.value)}
                  />
                </div>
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
                  {saving ? "Saving" : "Save landmarks page"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {!loading && !error ? (
        <>
          <RepeatableList
            title="Place filters"
            description="The category buttons visitors use to filter landmarks."
            items={groups}
            onChange={setGroups}
            createItem={() => ({ key: crypto.randomUUID(), label: "", value: "" })}
            addLabel="Add filter"
            getKey={(item) => item.key}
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
                  <Label>Value</Label>
                  <Input
                    value={item.value}
                    onChange={(event) => update({ value: event.target.value })}
                  />
                </div>
              </div>
            )}
          />
          <CultureNotesEditor notes={notes} onChange={setNotes} />
          <div className="flex justify-end">
            <Button type="button" disabled={saving} onClick={() => void save()}>
              {saving ? "Saving" : "Save landmarks page"}
            </Button>
          </div>
        </>
      ) : null}
    </div>
  )
}
