"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import {
  FeaturedImageField,
  type ImageDraft,
} from "@/components/dashboard/content/media-fields"
import {
  CultureNotesEditor,
  readCultureNotes,
  writeCultureNotes,
  type CultureNoteDraft,
} from "@/components/dashboard/content/culture-notes-editor"
import { RepeatableList } from "@/components/dashboard/content/repeatable-list"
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
import { confirmPublishSave, publicPageUrl, savedForWebsite } from "@/lib/cms"
import { CopyFieldsCard, readCopyDefaults, trimCopy } from "@/components/dashboard/content/copy-fields-card"
import { aboutLandmarksDefaults } from "@/lib/listing-defaults"
import { showNotification } from "@/lib/showNotification"

type ImpactStatDraft = {
  key: string
  value: string
  suffix: string
  label: string
}

type AboutContent = {
  introduction?: {
    heading?: string
    paragraphs?: string[]
    imageId?: string | null
    imageUrl?: string
    caption?: string
  }
  impact?: {
    eyebrow?: string
    title?: string
    description?: string
    stats?: Array<{ value: number; suffix?: string; label: string }>
  }
  history?: {
    heading?: string
    introduction?: string
    chapters?: Array<{
      number: string
      title: string
      paragraphs: string[]
      points?: string[]
    }>
  }
  community?: {
    heading?: string
    paragraphs?: string[]
    cta?: string
    href?: string
    imageId?: string | null
    imageUrl?: string
  }
  related?: {
    eyebrow?: string
    title?: string
    links?: Array<{ title: string; description: string; href: string }>
  }
  cultureNotes?: Array<{
    eyebrow: string
    title: string
    paragraphs: string[]
  }>
  landmarksPreview?: Record<string, string>
}

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

function lines(value: string): string[] {
  return value
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export function AboutPageView() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [saving, setSaving] = useState(false)
  const [label, setLabel] = useState("Our Story")
  const [title, setTitle] = useState("About Ikorodu\nNorth LCDA")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState<ContentStatus>("DRAFT")
  const [loadedStatus, setLoadedStatus] = useState<ContentStatus | null>(null)
  const [preservedContent, setPreservedContent] = useState<Record<string, unknown>>(
    {}
  )
  const [introHeading, setIntroHeading] = useState("")
  const [introParagraphs, setIntroParagraphs] = useState("")
  const [introCaption, setIntroCaption] = useState("")
  const [introImage, setIntroImage] = useState<ImageDraft | null>(null)
  const [impactEyebrow, setImpactEyebrow] = useState("")
  const [impactTitle, setImpactTitle] = useState("")
  const [impactDescription, setImpactDescription] = useState("")
  const [impactStats, setImpactStats] = useState<ImpactStatDraft[]>([])
  const [historyHeading, setHistoryHeading] = useState("")
  const [historyIntroduction, setHistoryIntroduction] = useState("")
  const [chapters, setChapters] = useState<
    Array<{ number: string; title: string; paragraphsText: string; pointsText: string }>
  >([])
  const [communityHeading, setCommunityHeading] = useState("")
  const [communityParagraphs, setCommunityParagraphs] = useState("")
  const [communityCta, setCommunityCta] = useState("")
  const [communityHref, setCommunityHref] = useState("/news")
  const [relatedEyebrow, setRelatedEyebrow] = useState("")
  const [relatedTitle, setRelatedTitle] = useState("")
  const [relatedLinks, setRelatedLinks] = useState<
    Array<{ title: string; description: string; href: string }>
  >([])
  const [cultureNotes, setCultureNotes] = useState<CultureNoteDraft[]>([])
  const [landmarksPreview, setLandmarksPreview] = useState(aboutLandmarksDefaults)

  const load = useCallback(() => {
    setLoading(true)
    setLoadError("")
    getPage("about")
      .then((result) => {
        const page = result.page
        const content = (page.content ?? {}) as AboutContent
        setPreservedContent(
          page.content && typeof page.content === "object" && !Array.isArray(page.content)
            ? { ...(page.content as Record<string, unknown>) }
            : {}
        )
        setLabel(page.label)
        setTitle(page.title)
        setDescription(page.description)
        setStatus(page.status)
        setLoadedStatus(page.status)
        setIntroHeading(content.introduction?.heading ?? "")
        setIntroParagraphs((content.introduction?.paragraphs ?? []).join("\n\n"))
        setIntroCaption(content.introduction?.caption ?? "")
        setIntroImage(
          content.introduction?.imageId && content.introduction.imageUrl
            ? {
                mediaId: content.introduction.imageId,
                url: content.introduction.imageUrl,
                alt: page.title,
              }
            : page.coverImage
              ? {
                  mediaId: page.coverImage.id,
                  url: page.coverImage.url,
                  alt: page.coverImage.alt,
                }
              : null
        )
        setImpactEyebrow(content.impact?.eyebrow ?? "")
        setImpactTitle(content.impact?.title ?? "")
        setImpactDescription(content.impact?.description ?? "")
        setImpactStats(
          (content.impact?.stats ?? []).map((stat) => ({
            key: crypto.randomUUID(),
            value: String(stat.value ?? ""),
            suffix: stat.suffix ?? "",
            label: stat.label ?? "",
          }))
        )
        setHistoryHeading(content.history?.heading ?? "")
        setHistoryIntroduction(content.history?.introduction ?? "")
        setChapters(
          (content.history?.chapters ?? []).map((chapter) => ({
            number: chapter.number,
            title: chapter.title,
            paragraphsText: (chapter.paragraphs ?? []).join("\n\n"),
            pointsText: (chapter.points ?? []).join("\n"),
          })),
        )
        setCommunityHeading(content.community?.heading ?? "")
        setCommunityParagraphs((content.community?.paragraphs ?? []).join("\n\n"))
        setCommunityCta(content.community?.cta ?? "")
        setCommunityHref(content.community?.href ?? "/news")
        setRelatedEyebrow(content.related?.eyebrow ?? "")
        setRelatedTitle(content.related?.title ?? "")
        setRelatedLinks(content.related?.links ?? [])
        setCultureNotes(readCultureNotes(content.cultureNotes))
        setLandmarksPreview(readCopyDefaults(content.landmarksPreview, aboutLandmarksDefaults))
      })
      .catch((caught: unknown) => {
        if (caught instanceof ApiError && caught.statusCode === 404) {
          setLoadError("")
          setLoading(false)
          return
        }
        if (caught instanceof ApiError && caught.statusCode === 401) {
          saveReturnPath()
          router.replace("/auth/signin")
          return
        }
        setLoadError(failure(caught))
      })
      .finally(() => setLoading(false))
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!confirmPublishSave(loadedStatus, status)) return

    const stats = impactStats
      .map((stat) => ({
        value: Number(stat.value),
        suffix: stat.suffix.trim() || undefined,
        label: stat.label.trim(),
      }))
      .filter((stat) => Number.isFinite(stat.value) && stat.label)

    setSaving(true)
    try {
      await updatePage("about", {
        label: label.trim(),
        title: title.trim(),
        description: description.trim(),
        status,
        coverImageId: introImage?.mediaId ?? null,
        content: {
          ...preservedContent,
          introduction: {
            heading: introHeading.trim(),
            paragraphs: lines(introParagraphs.replace(/\n\n/g, "\n")).length
              ? introParagraphs
                  .split(/\n\s*\n/)
                  .map((part) => part.trim())
                  .filter(Boolean)
              : lines(introParagraphs),
            imageId: introImage?.mediaId ?? null,
            imageUrl: introImage?.url,
            caption: introCaption.trim(),
          },
          impact: {
            eyebrow: impactEyebrow.trim(),
            title: impactTitle.trim(),
            description: impactDescription.trim(),
            stats,
          },
          history: {
            heading: historyHeading.trim(),
            introduction: historyIntroduction.trim(),
            chapters: chapters.map((chapter, index) => ({
              number: chapter.number.trim() || String(index + 1).padStart(2, "0"),
              title: chapter.title.trim(),
              paragraphs: chapter.paragraphsText
                .split(/\n\s*\n/)
                .map((part) => part.trim())
                .filter(Boolean),
              points: lines(chapter.pointsText),
            })),
          },
          community: {
            heading: communityHeading.trim(),
            paragraphs: communityParagraphs
              .split(/\n\s*\n/)
              .map((part) => part.trim())
              .filter(Boolean),
            cta: communityCta.trim(),
            href: communityHref.trim(),
            imageId: introImage?.mediaId ?? null,
            imageUrl: introImage?.url,
          },
          related: {
            eyebrow: relatedEyebrow.trim(),
            title: relatedTitle.trim(),
            links: relatedLinks
              .map((link) => ({
                title: link.title.trim(),
                description: link.description.trim(),
                href: link.href.trim(),
              }))
              .filter((link) => link.title || link.href),
          },
          cultureNotes: writeCultureNotes(cultureNotes),
          landmarksPreview: trimCopy(landmarksPreview),
        },
      })
      showNotification({ type: "success", message: savedForWebsite("About page saved") })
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

  if (loading) {
    return <ContentLoading label="Loading About page" />
  }

  if (loadError) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">About page</h1>
        <ContentLoadError message={loadError} onRetry={load} />
      </div>
    )
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={(event) => void save(event)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Button variant="ghost" size="sm" asChild className="-ml-2 self-start">
            <Link href="/dashboard/pages">Pages</Link>
          </Button>
          <h1 className="text-3xl font-semibold tracking-tight">About page</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Edit the public story at {publicPageUrl("/about")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <a href={publicPageUrl("/about")} target="_blank" rel="noreferrer">
              Public page
            </a>
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving" : "Save About page"}
          </Button>
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Page intro</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="label">Small heading</Label>
                <Input id="label" value={label} onChange={(e) => setLabel(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="title">Page title</Label>
                <Textarea
                  id="title"
                  value={title}
                  rows={2}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="description">Short introduction</Label>
                <Textarea
                  id="description"
                  value={description}
                  rows={3}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Introduction</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="intro-heading">Heading</Label>
                <Textarea
                  id="intro-heading"
                  value={introHeading}
                  rows={2}
                  onChange={(e) => setIntroHeading(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="intro-paragraphs">Paragraphs</Label>
                <Textarea
                  id="intro-paragraphs"
                  value={introParagraphs}
                  rows={6}
                  onChange={(e) => setIntroParagraphs(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">Separate paragraphs with a blank line.</p>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="intro-caption">Caption</Label>
                <Input
                  id="intro-caption"
                  value={introCaption}
                  onChange={(e) => setIntroCaption(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Impact figures</CardTitle>
              <CardDescription>
                Add each figure with a number, an optional suffix such as +, and a short label.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>Small heading</Label>
                <Input
                  value={impactEyebrow}
                  onChange={(e) => setImpactEyebrow(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Section title</Label>
                <Input
                  value={impactTitle}
                  onChange={(e) => setImpactTitle(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Short introduction</Label>
                <Textarea
                  value={impactDescription}
                  onChange={(e) => setImpactDescription(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <RepeatableList
            title="Impact stats"
            description="Value, optional suffix, and label for each figure."
            items={impactStats}
            onChange={setImpactStats}
            createItem={() => ({
              key: crypto.randomUUID(),
              value: "",
              suffix: "",
              label: "",
            })}
            addLabel="Add figure"
            emptyLabel="No impact figures yet."
            getKey={(item) => item.key}
            renderItem={(item, _index, update) => (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-2">
                  <Label>Value</Label>
                  <Input
                    inputMode="numeric"
                    value={item.value}
                    onChange={(e) => update({ value: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Suffix</Label>
                  <Input
                    value={item.suffix}
                    onChange={(e) => update({ suffix: e.target.value })}
                    placeholder="+"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Label</Label>
                  <Input
                    value={item.label}
                    onChange={(e) => update({ label: e.target.value })}
                  />
                </div>
              </div>
            )}
          />

          <Card>
            <CardHeader>
              <CardTitle>History intro</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Textarea
                value={historyHeading}
                rows={2}
                onChange={(e) => setHistoryHeading(e.target.value)}
                placeholder="Heading"
              />
              <Textarea
                value={historyIntroduction}
                rows={2}
                onChange={(e) => setHistoryIntroduction(e.target.value)}
                placeholder="Introduction"
              />
            </CardContent>
          </Card>

          <RepeatableList
            title="History chapters"
            description="Add chapters with paragraphs and optional bullet points."
            items={chapters}
            onChange={setChapters}
            createItem={() => ({
              number: "",
              title: "",
              paragraphsText: "",
              pointsText: "",
            })}
            addLabel="Add chapter"
            renderItem={(item, _index, update) => (
              <div className="flex flex-col gap-3">
                <div className="grid gap-3 sm:grid-cols-[120px_minmax(0,1fr)]">
                  <div className="flex flex-col gap-2">
                    <Label>Number</Label>
                    <Input
                      value={item.number}
                      onChange={(e) => update({ number: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Title</Label>
                    <Input
                      value={item.title}
                      onChange={(e) => update({ title: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Paragraphs</Label>
                  <Textarea
                    rows={4}
                    value={item.paragraphsText}
                    onChange={(e) => update({ paragraphsText: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground">
                    Separate paragraphs with a blank line.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Points (optional, one per line)</Label>
                  <Textarea
                    rows={4}
                    value={item.pointsText}
                    onChange={(e) => update({ pointsText: e.target.value })}
                  />
                </div>
              </div>
            )}
          />

          <Card>
            <CardHeader>
              <CardTitle>Community band</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Textarea
                value={communityHeading}
                rows={2}
                onChange={(e) => setCommunityHeading(e.target.value)}
              />
              <Textarea
                value={communityParagraphs}
                rows={4}
                onChange={(e) => setCommunityParagraphs(e.target.value)}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  value={communityCta}
                  onChange={(e) => setCommunityCta(e.target.value)}
                  placeholder="Button label"
                />
                <Input
                  value={communityHref}
                  onChange={(e) => setCommunityHref(e.target.value)}
                  placeholder="/news"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Related section</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Input
                value={relatedEyebrow}
                onChange={(e) => setRelatedEyebrow(e.target.value)}
                placeholder="Related eyebrow"
              />
              <Input
                value={relatedTitle}
                onChange={(e) => setRelatedTitle(e.target.value)}
                placeholder="Related title"
              />
            </CardContent>
          </Card>

          <CopyFieldsCard
            title="Landmarks preview"
            description="The places preview shown on the About page."
            fields={[
              { key: "eyebrow", label: "Small heading" },
              { key: "title", label: "Heading" },
              { key: "description", label: "Description", multiline: true },
              { key: "cta", label: "See all places button" },
              { key: "empty", label: "Empty message" },
            ]}
            values={landmarksPreview}
            onChange={(key, value) =>
              setLandmarksPreview((current) => ({ ...current, [key]: value }))
            }
          />

          <CultureNotesEditor
            notes={cultureNotes}
            onChange={setCultureNotes}
            description="Culture notes stored with the About page. The public landmarks page uses the notes on the Landmarks editor."
          />

          <RepeatableList
            title="Related links"
            items={relatedLinks}
            onChange={setRelatedLinks}
            createItem={() => ({ title: "", description: "", href: "/" })}
            addLabel="Add related link"
            renderItem={(item, _index, update) => (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2">
                  <Label>Title</Label>
                  <Input
                    value={item.title}
                    onChange={(e) => update({ title: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Description</Label>
                  <Textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => update({ description: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Link</Label>
                  <Input
                    value={item.href}
                    onChange={(e) => update({ href: e.target.value })}
                  />
                </div>
              </div>
            )}
          />
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Cover image</CardTitle>
              <CardDescription>Used for the About introduction and community band.</CardDescription>
            </CardHeader>
            <CardContent>
              <FeaturedImageField
                image={introImage}
                title={title.replace(/\n/g, " ")}
                onImage={setIntroImage}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Publish</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <StatusSelect value={status} onChange={setStatus} />
              <Button type="submit" disabled={saving}>
                {saving ? "Saving" : "Save About page"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
