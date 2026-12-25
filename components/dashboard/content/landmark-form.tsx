"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { ContentLoadError, ContentLoading } from "@/components/dashboard/content/load-state"
import {
  FeaturedImageField,
  type ImageDraft,
} from "@/components/dashboard/content/media-fields"
import { StatusSelect } from "@/components/dashboard/content/status-select"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  ApiError,
  createLandmark,
  getLandmark,
  landmarkGroupLabels,
  saveReturnPath,
  updateLandmark,
  type ContentStatus,
  type LandmarkGroup,
} from "@/lib"
import { confirmPublishSave, savedForWebsite } from "@/lib/cms"
import { showNotification } from "@/lib/showNotification"

const groups = Object.keys(landmarkGroupLabels) as LandmarkGroup[]

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

export function LandmarkForm({ id }: { id?: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(Boolean(id))
  const [loadError, setLoadError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState("")
  const [place, setPlace] = useState("")
  const [group, setGroup] = useState<LandmarkGroup>("community")
  const [summary, setSummary] = useState("")
  const [caption, setCaption] = useState("")
  const [imageAlt, setImageAlt] = useState("")
  const [sortOrder, setSortOrder] = useState(0)
  const [status, setStatus] = useState<ContentStatus>("DRAFT")
  const [loadedStatus, setLoadedStatus] = useState<ContentStatus | null>(null)
  const [image, setImage] = useState<ImageDraft | null>(null)

  useEffect(() => {
    if (!id) return
    let active = true
    getLandmark(id)
      .then((result) => {
        if (!active) return
        const landmark = result.landmark
        setTitle(landmark.title)
        setPlace(landmark.place)
        setGroup(landmark.group)
        setSummary(landmark.summary)
        setCaption(landmark.caption ?? "")
        setImageAlt(landmark.image?.alt ?? "")
        setSortOrder(landmark.sortOrder)
        setStatus(landmark.status)
        setLoadedStatus(landmark.status)
        setImage(
          landmark.image
            ? {
                mediaId: landmark.image.id,
                url: landmark.image.url,
                alt: landmark.image.alt,
              }
            : null
        )
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.statusCode === 401) {
          saveReturnPath()
          router.replace("/auth/signin")
          return
        }
        setLoadError(failure(error))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, reloadKey, router])

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!confirmPublishSave(loadedStatus, status)) return
    setSaving(true)
    try {
      const payload = {
        title: title.trim(),
        place: place.trim(),
        group,
        summary: summary.trim(),
        caption: caption.trim() || null,
        sortOrder,
        status,
        imageId: image?.mediaId ?? null,
        imageAlt: imageAlt.trim() || image?.alt || title.trim() || undefined,
      }
      const result = id
        ? await updateLandmark(id, payload)
        : await createLandmark(payload)
      showNotification({
        type: "success",
        message: savedForWebsite(id ? "Landmark saved" : "Landmark created"),
      })
      setLoadedStatus(status)
      if (!id) router.replace(`/dashboard/pages/landmarks/${result.landmark.id}`)
    } catch (error) {
      if (error instanceof ApiError && error.statusCode === 401) {
        saveReturnPath()
        router.replace("/auth/signin")
        return
      }
      showNotification({ type: "error", message: failure(error) })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <ContentLoading label="Loading landmark" />

  if (loadError) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Edit landmark</h1>
        <ContentLoadError
          message={loadError}
          onRetry={() => {
            setLoading(true)
            setLoadError("")
            setReloadKey((current) => current + 1)
          }}
        />
      </div>
    )
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={(event) => void save(event)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {id ? "Edit landmark" : "New landmark"}
          </h1>
        </div>
        <Button variant="outline" asChild>
          <Link href="/dashboard/pages/landmarks">Back</Link>
        </Button>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={title} required onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="place">Place</Label>
                <Input id="place" value={place} required onChange={(e) => setPlace(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="group">Group</Label>
                <select
                  id="group"
                  value={group}
                  className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
                  onChange={(e) => setGroup(e.target.value as LandmarkGroup)}
                >
                  {groups.map((option) => (
                    <option key={option} value={option}>
                      {landmarkGroupLabels[option]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="summary">Summary</Label>
              <Textarea
                id="summary"
                value={summary}
                required
                rows={5}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="caption">Caption</Label>
              <Input id="caption" value={caption} onChange={(e) => setCaption(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="imageAlt">Photo description</Label>
              <Input
                id="imageAlt"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                placeholder="Describe the photograph for screen readers"
              />
            </div>
          </CardContent>
        </Card>
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Image</CardTitle>
            </CardHeader>
            <CardContent>
              <FeaturedImageField
                image={image}
                title={imageAlt || title}
                onImage={(next) => {
                  setImage(next)
                  if (next?.alt && !imageAlt.trim()) setImageAlt(next.alt)
                }}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Publish</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              />
              <StatusSelect value={status} onChange={setStatus} />
              <Button type="submit" disabled={saving}>
                {saving ? "Saving" : id ? "Save landmark" : "Create landmark"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
