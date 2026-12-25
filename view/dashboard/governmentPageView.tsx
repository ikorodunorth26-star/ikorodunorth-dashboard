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
import { Textarea } from "@/components/ui/textarea"
import {
  ApiError,
  getPage,
  saveReturnPath,
  updatePage,
  type ContentStatus,
  type SitePageKey,
} from "@/lib"
import { confirmPublishSave, isUnstoredPage, savedForWebsite } from "@/lib/cms"
import {
  executivePageDefaults,
  legislativePageDefaults,
  managementPageDefaults,
  nulgePageDefaults,
  type DirectoryDefault,
  type OfficeDefault,
  type OverviewDefault,
  type RelatedDefault,
} from "@/lib/government-defaults"
import { asRecord, asString, asStringArray } from "@/lib/page-content"
import { showNotification } from "@/lib/showNotification"

type ResponsibilityDraft = { key: string; title: string; description: string }
type RelatedDraft = { key: string; href: string; title: string; description: string }

type GovernmentPageKind = "executive" | "legislative" | "management" | "nulge"

const pageMeta: Record<
  GovernmentPageKind,
  {
    pageKey: SitePageKey
    heading: string
    blurb: string
    publicPath: string
    label: string
    title: string
    description: string
    overview?: OverviewDefault
    office?: OfficeDefault
    directory: DirectoryDefault
    related?: RelatedDefault
  }
> = {
  executive: {
    pageKey: "executive",
    heading: "Executive Council page",
    blurb:
      "Edit the page introduction, chairman office brief, directory headings and related links.",
    publicPath: "/government/executive-council",
    ...executivePageDefaults,
  },
  legislative: {
    pageKey: "legislative",
    heading: "Legislative House page",
    blurb:
      "Edit the page introduction, chamber overview, directory headings and related links.",
    publicPath: "/government/legislative-house",
    ...legislativePageDefaults,
  },
  management: {
    pageKey: "management",
    heading: "Management Team page",
    blurb:
      "Edit the page introduction, administration overview, directory headings and related links.",
    publicPath: "/government/management-team",
    ...managementPageDefaults,
  },
  nulge: {
    pageKey: "nulge",
    heading: "NULGE Exco page",
    blurb:
      "Edit the page introduction, union overview, directory headings and related links.",
    publicPath: "/government/nulge-exco",
    ...nulgePageDefaults,
  },
}

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

function readOverview(value: unknown, fallback?: OverviewDefault) {
  const record = asRecord(value)
  const responsibilities = Array.isArray(record.responsibilities)
    ? record.responsibilities
    : fallback?.responsibilities ?? []
  return {
    eyebrow: asString(record.eyebrow, fallback?.eyebrow ?? ""),
    heading: asString(record.heading, fallback?.heading ?? ""),
    description: asString(record.description, fallback?.description ?? ""),
    responsibilities: responsibilities.map((item, index) => {
      const row = asRecord(item)
      const fallbackRow = fallback?.responsibilities[index]
      return {
        key: `responsibility-${index}`,
        title: asString(row.title, fallbackRow?.title ?? ""),
        description: asString(row.description, fallbackRow?.description ?? ""),
      }
    }),
  }
}

function readRelated(value: unknown, fallback?: RelatedDefault) {
  const record = asRecord(value)
  const links = Array.isArray(record.links) ? record.links : fallback?.links ?? []
  return {
    title: asString(record.title, fallback?.title ?? "More about your local government"),
    links: links.map((item, index) => {
      const row = asRecord(item)
      const fallbackRow = fallback?.links[index]
      return {
        key: `related-${index}`,
        href: asString(row.href, fallbackRow?.href ?? ""),
        title: asString(row.title, fallbackRow?.title ?? ""),
        description: asString(row.description, fallbackRow?.description ?? ""),
      }
    }),
  }
}

export function GovernmentPageView({ kind }: { kind: GovernmentPageKind }) {
  const meta = pageMeta[kind]
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [label, setLabel] = useState(meta.label)
  const [title, setTitle] = useState(meta.title)
  const [description, setDescription] = useState(meta.description)
  const [status, setStatus] = useState<ContentStatus>("DRAFT")
  const [loadedStatus, setLoadedStatus] = useState<ContentStatus | null>(null)
  const [overviewEyebrow, setOverviewEyebrow] = useState(meta.overview?.eyebrow ?? "")
  const [overviewHeading, setOverviewHeading] = useState(meta.overview?.heading ?? "")
  const [overviewDescription, setOverviewDescription] = useState(
    meta.overview?.description ?? ""
  )
  const [responsibilities, setResponsibilities] = useState<ResponsibilityDraft[]>(
    (meta.overview?.responsibilities ?? []).map((item, index) => ({
      key: `responsibility-${index}`,
      ...item,
    }))
  )
  const [officeHeading, setOfficeHeading] = useState(meta.office?.heading ?? "")
  const [officeIntroduction, setOfficeIntroduction] = useState(
    meta.office?.introduction ?? ""
  )
  const [briefLabel, setBriefLabel] = useState(meta.office?.briefLabel ?? "")
  const [statement, setStatement] = useState(meta.office?.statement ?? "")
  const [officeParagraphs, setOfficeParagraphs] = useState(
    (meta.office?.paragraphs ?? []).join("\n\n")
  )
  const [officeEmail, setOfficeEmail] = useState(meta.office?.email ?? "")
  const [officePhone, setOfficePhone] = useState(meta.office?.phone ?? "")
  const [profileLabel, setProfileLabel] = useState(meta.office?.profileLabel ?? "")
  const [directoryTitle, setDirectoryTitle] = useState(meta.directory.title)
  const [directoryDescription, setDirectoryDescription] = useState(
    meta.directory.description
  )
  const [relatedTitle, setRelatedTitle] = useState(meta.related?.title ?? "")
  const [relatedLinks, setRelatedLinks] = useState<RelatedDraft[]>(
    (meta.related?.links ?? []).map((item, index) => ({
      key: `related-${index}`,
      ...item,
    }))
  )
  const [restContent, setRestContent] = useState<Record<string, unknown>>({})

  const applyDefaults = useCallback(() => {
    setLabel(meta.label)
    setTitle(meta.title)
    setDescription(meta.description)
    setStatus("DRAFT")
    setLoadedStatus(null)
    const overview = readOverview(undefined, meta.overview)
    setOverviewEyebrow(overview.eyebrow)
    setOverviewHeading(overview.heading)
    setOverviewDescription(overview.description)
    setResponsibilities(overview.responsibilities)
    setOfficeHeading(meta.office?.heading ?? "")
    setOfficeIntroduction(meta.office?.introduction ?? "")
    setBriefLabel(meta.office?.briefLabel ?? "")
    setStatement(meta.office?.statement ?? "")
    setOfficeParagraphs((meta.office?.paragraphs ?? []).join("\n\n"))
    setOfficeEmail(meta.office?.email ?? "")
    setOfficePhone(meta.office?.phone ?? "")
    setProfileLabel(meta.office?.profileLabel ?? "")
    setDirectoryTitle(meta.directory.title)
    setDirectoryDescription(meta.directory.description)
    const related = readRelated(undefined, meta.related)
    setRelatedTitle(related.title)
    setRelatedLinks(related.links)
    setRestContent({})
  }, [meta])

  const load = useCallback(() => {
    setLoading(true)
    setLoadError("")
    getPage(meta.pageKey)
      .then((result) => {
        const page = result.page
        const content = asRecord(page.content)
        setLabel(page.label || meta.label)
        setTitle(page.title || meta.title)
        setDescription(page.description || meta.description)
        setStatus(page.status)
        setLoadedStatus(page.status)
        const overview = readOverview(content.overview, meta.overview)
        setOverviewEyebrow(overview.eyebrow)
        setOverviewHeading(overview.heading)
        setOverviewDescription(overview.description)
        setResponsibilities(overview.responsibilities)
        const office = asRecord(content.office)
        setOfficeHeading(asString(office.heading, meta.office?.heading ?? ""))
        setOfficeIntroduction(
          asString(office.introduction, meta.office?.introduction ?? "")
        )
        setBriefLabel(asString(office.briefLabel, meta.office?.briefLabel ?? ""))
        setStatement(asString(office.statement, meta.office?.statement ?? ""))
        setOfficeParagraphs(
          asStringArray(office.paragraphs).join("\n\n") ||
            (meta.office?.paragraphs ?? []).join("\n\n")
        )
        setOfficeEmail(asString(office.email, meta.office?.email ?? ""))
        setOfficePhone(asString(office.phone, meta.office?.phone ?? ""))
        setProfileLabel(asString(office.profileLabel, meta.office?.profileLabel ?? ""))
        const directory = asRecord(content.directory)
        setDirectoryTitle(asString(directory.title, meta.directory.title))
        setDirectoryDescription(
          asString(directory.description, meta.directory.description)
        )
        const related = readRelated(content.related, meta.related)
        setRelatedTitle(related.title)
        setRelatedLinks(related.links)
        const rest = { ...content }
        delete rest.overview
        delete rest.office
        delete rest.directory
        delete rest.related
        setRestContent(rest)
        setLoadError("")
      })
      .catch((caught: unknown) => {
        if (caught instanceof ApiError && caught.statusCode === 401) {
          saveReturnPath()
          router.replace("/auth/signin")
          return
        }
        applyDefaults()
        if (isUnstoredPage(caught)) {
          setLoadError("")
          return
        }
        setLoadError(failure(caught))
      })
      .finally(() => setLoading(false))
  }, [applyDefaults, meta, router])

  useEffect(() => {
    load()
  }, [load])

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!confirmPublishSave(loadedStatus, status)) return
    setSaving(true)
    try {
      const content: Record<string, unknown> = {
        ...restContent,
        directory: {
          title: directoryTitle.trim(),
          description: directoryDescription.trim(),
        },
      }
      if (meta.overview) {
        content.overview = {
          eyebrow: overviewEyebrow.trim(),
          heading: overviewHeading.trim(),
          description: overviewDescription.trim(),
          responsibilities: responsibilities
            .map((item) => ({
              title: item.title.trim(),
              description: item.description.trim(),
            }))
            .filter((item) => item.title || item.description),
        }
      }
      if (meta.office) {
        content.office = {
          heading: officeHeading.trim(),
          introduction: officeIntroduction.trim(),
          briefLabel: briefLabel.trim(),
          statement: statement.trim(),
          paragraphs: officeParagraphs
            .split(/\n\s*\n/)
            .map((part) => part.trim())
            .filter(Boolean),
          email: officeEmail.trim(),
          phone: officePhone.trim(),
          profileLabel: profileLabel.trim(),
        }
      }
      if (meta.related) {
        content.related = {
          title: relatedTitle.trim(),
          links: relatedLinks
            .map((item) => ({
              href: item.href.trim(),
              title: item.title.trim(),
              description: item.description.trim(),
            }))
            .filter((item) => item.title || item.href),
        }
      }
      await updatePage(meta.pageKey, {
        label: label.trim() || meta.label,
        title: title.trim() || meta.title,
        description: description.trim(),
        status,
        content,
      })
      showNotification({
        type: "success",
        message: savedForWebsite(`${meta.heading} saved`),
      })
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
    <PageDocumentShell
      heading={meta.heading}
      blurb={meta.blurb}
      publicPath={meta.publicPath}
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
      sidebarNote="People on this page are edited in the matching directory. Save as draft to keep the public page on the current website copy."
    >
      {meta.office ? (
        <Card>
          <CardHeader>
            <CardTitle>Chairman office brief</CardTitle>
            <CardDescription>
              The office heading, introduction and chairman brief. The chairman name and portrait come from the Executive Council directory.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="office-heading">Office heading</Label>
              <Input
                id="office-heading"
                value={officeHeading}
                onChange={(event) => setOfficeHeading(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="office-introduction">Introduction</Label>
              <Textarea
                id="office-introduction"
                rows={3}
                value={officeIntroduction}
                onChange={(event) => setOfficeIntroduction(event.target.value)}
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="office-brief">Brief label</Label>
                <Input
                  id="office-brief"
                  value={briefLabel}
                  onChange={(event) => setBriefLabel(event.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="office-profile">Profile button</Label>
                <Input
                  id="office-profile"
                  value={profileLabel}
                  onChange={(event) => setProfileLabel(event.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="office-statement">Statement</Label>
              <Textarea
                id="office-statement"
                rows={3}
                value={statement}
                onChange={(event) => setStatement(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="office-paragraphs">Brief paragraphs</Label>
              <Textarea
                id="office-paragraphs"
                rows={6}
                value={officeParagraphs}
                onChange={(event) => setOfficeParagraphs(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Separate paragraphs with a blank line.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="office-email">Office email</Label>
                <Input
                  id="office-email"
                  value={officeEmail}
                  onChange={(event) => setOfficeEmail(event.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="office-phone">Office phone</Label>
                <Input
                  id="office-phone"
                  value={officePhone}
                  onChange={(event) => setOfficePhone(event.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {meta.overview ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Overview</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="overview-eyebrow">Small heading</Label>
                <Input
                  id="overview-eyebrow"
                  value={overviewEyebrow}
                  onChange={(event) => setOverviewEyebrow(event.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="overview-heading">Heading</Label>
                <Input
                  id="overview-heading"
                  value={overviewHeading}
                  onChange={(event) => setOverviewHeading(event.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="overview-description">Description</Label>
                <Textarea
                  id="overview-description"
                  rows={4}
                  value={overviewDescription}
                  onChange={(event) => setOverviewDescription(event.target.value)}
                />
              </div>
            </CardContent>
          </Card>
          <RepeatableList
            title="Overview points"
            items={responsibilities}
            onChange={setResponsibilities}
            createItem={() => ({
              key: crypto.randomUUID(),
              title: "",
              description: "",
            })}
            addLabel="Add point"
            getKey={(item) => item.key}
            renderItem={(item, _index, update) => (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2">
                  <Label>Title</Label>
                  <Input
                    value={item.title}
                    onChange={(event) => update({ title: event.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Description</Label>
                  <Textarea
                    rows={3}
                    value={item.description}
                    onChange={(event) => update({ description: event.target.value })}
                  />
                </div>
              </div>
            )}
          />
        </>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Directory headings</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="directory-title">Title</Label>
            <Input
              id="directory-title"
              value={directoryTitle}
              onChange={(event) => setDirectoryTitle(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="directory-description">Description</Label>
            <Textarea
              id="directory-description"
              rows={3}
              value={directoryDescription}
              onChange={(event) => setDirectoryDescription(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {meta.related ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Related links heading</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                value={relatedTitle}
                onChange={(event) => setRelatedTitle(event.target.value)}
              />
            </CardContent>
          </Card>
          <RepeatableList
            title="Related links"
            items={relatedLinks}
            onChange={setRelatedLinks}
            createItem={() => ({
              key: crypto.randomUUID(),
              href: "/",
              title: "",
              description: "",
            })}
            addLabel="Add related link"
            getKey={(item) => item.key}
            renderItem={(item, _index, update) => (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2">
                  <Label>Title</Label>
                  <Input
                    value={item.title}
                    onChange={(event) => update({ title: event.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Description</Label>
                  <Textarea
                    rows={2}
                    value={item.description}
                    onChange={(event) => update({ description: event.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Link</Label>
                  <Input
                    value={item.href}
                    onChange={(event) => update({ href: event.target.value })}
                  />
                </div>
              </div>
            )}
          />
        </>
      ) : null}
    </PageDocumentShell>
  )
}
