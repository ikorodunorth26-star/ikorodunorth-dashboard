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
} from "@/lib"
import { confirmPublishSave, isMissingPage, savedForWebsite } from "@/lib/cms"
import { legalDefaultDocuments } from "@/lib/legal-defaults"
import { asRecord, asString, asStringArray } from "@/lib/page-content"
import { showNotification } from "@/lib/showNotification"

const legalDocs = [
  {
    slug: "privacy-policy",
    heading: "Privacy policy",
    publicPath: "/privacy-policy",
    defaultTitle: "Privacy policy",
    defaultDescription:
      "How Ikorodu North LCDA handles information when you use the council website.",
  },
  {
    slug: "accessibility",
    heading: "Accessibility",
    publicPath: "/accessibility",
    defaultTitle: "Accessibility",
    defaultDescription:
      "How to use the council website with a keyboard, a screen reader, or reduced motion.",
  },
  {
    slug: "terms-of-use",
    heading: "Terms of use",
    publicPath: "/terms-of-use",
    defaultTitle: "Terms of use",
    defaultDescription: "The terms for reading and using the official council website.",
  },
] as const

type SectionDraft = { key: string; heading: string; paragraphsText: string }
type DocumentDraft = {
  slug: (typeof legalDocs)[number]["slug"]
  label: string
  title: string
  description: string
  updated: string
  sections: SectionDraft[]
}

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

function emptyDocument(
  slug: DocumentDraft["slug"],
  title: string,
  description: string
): DocumentDraft {
  const fallback = legalDefaultDocuments[slug]
  return {
    slug,
    label: fallback.label,
    title: fallback.title || title,
    description: fallback.description || description,
    updated: fallback.updated,
    sections: fallback.sections.map((section, index) => ({
      key: `${slug}-${index}`,
      heading: section.heading,
      paragraphsText: section.paragraphs.join("\n\n"),
    })),
  }
}

function readDocument(
  slug: DocumentDraft["slug"],
  value: unknown,
  fallbackTitle: string,
  fallbackDescription: string
): DocumentDraft {
  const record = asRecord(value)
  const sections = Array.isArray(record.sections) ? record.sections : []
  return {
    slug,
    label: asString(record.label, "Legal"),
    title: asString(record.title, fallbackTitle),
    description: asString(record.description, fallbackDescription),
    updated: asString(record.updated),
    sections: sections.map((item, index) => {
      const section = asRecord(item)
      return {
        key: `${slug}-${index}`,
        heading: asString(section.heading),
        paragraphsText: asStringArray(section.paragraphs).join("\n\n"),
      }
    }),
  }
}

export function LegalPageView() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [label, setLabel] = useState("Legal")
  const [title, setTitle] = useState("Legal pages")
  const [description, setDescription] = useState(
    "Privacy, accessibility and terms of use for the public website."
  )
  const [status, setStatus] = useState<ContentStatus>("DRAFT")
  const [loadedStatus, setLoadedStatus] = useState<ContentStatus | null>(null)
  const [documents, setDocuments] = useState<DocumentDraft[]>(
    legalDocs.map((doc) =>
      emptyDocument(doc.slug, doc.defaultTitle, doc.defaultDescription)
    )
  )
  const [restContent, setRestContent] = useState<Record<string, unknown>>({})

  const load = useCallback(() => {
    getPage("legal")
      .then((result) => {
        const page = result.page
        const content = asRecord(page.content)
        const source = asRecord(content.documents ?? content)
        setLabel(page.label || "Legal")
        setTitle(page.title || "Legal pages")
        setDescription(page.description)
        setStatus(page.status)
        setLoadedStatus(page.status)
        setDocuments(
          legalDocs.map((doc) =>
            readDocument(
              doc.slug,
              source[doc.slug],
              doc.defaultTitle,
              doc.defaultDescription
            )
          )
        )
        const rest = { ...content }
        delete rest.documents
        delete rest["privacy-policy"]
        delete rest.accessibility
        delete rest["terms-of-use"]
        setRestContent(rest)
        setLoadError("")
      })
      .catch((caught: unknown) => {
        if (caught instanceof ApiError && caught.statusCode === 401) {
          saveReturnPath()
          router.replace("/auth/signin")
          return
        }
        if (isMissingPage(caught)) {
          setLoadError("")
          return
        }
        setLoadError(failure(caught))
      })
      .finally(() => setLoading(false))
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  function updateDocument(slug: DocumentDraft["slug"], patch: Partial<DocumentDraft>) {
    setDocuments((current) =>
      current.map((item) => (item.slug === slug ? { ...item, ...patch } : item))
    )
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!confirmPublishSave(loadedStatus, status)) return
    setSaving(true)
    try {
      const serialized = Object.fromEntries(
        documents.map((doc) => [
          doc.slug,
          {
            slug: doc.slug,
            label: doc.label.trim() || "Legal",
            title: doc.title.trim(),
            description: doc.description.trim(),
            updated: doc.updated.trim(),
            sections: doc.sections
              .map((section) => ({
                heading: section.heading.trim(),
                paragraphs: section.paragraphsText
                  .split(/\n\s*\n/)
                  .map((part) => part.trim())
                  .filter(Boolean),
              }))
              .filter((section) => section.heading || section.paragraphs.length),
          },
        ])
      )
      await updatePage("legal", {
        label: label.trim() || "Legal",
        title: title.trim() || "Legal pages",
        description: description.trim(),
        status,
        content: {
          ...restContent,
          documents: serialized,
        },
      })
      showNotification({
        type: "success",
        message: savedForWebsite("Legal pages saved"),
      })
      setLoadError("")
      load()
    } catch (caught) {
      if (caught instanceof ApiError && caught.statusCode === 401) {
        saveReturnPath()
        router.replace("/auth/signin")
        return
      }
      const message = failure(caught)
      setLoadError(message)
      showNotification({ type: "error", message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {loadError ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">
          {loadError}
        </div>
      ) : null}
      <PageDocumentShell
        heading="Legal pages"
        blurb="Edit the privacy policy, accessibility statement and terms of use."
        publicPath="/privacy-policy"
        loading={loading}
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
        {documents.map((doc) => {
          const meta = legalDocs.find((item) => item.slug === doc.slug)
          return (
            <Card key={doc.slug}>
              <CardHeader>
                <CardTitle>{meta?.heading ?? doc.title}</CardTitle>
                <CardDescription>
                  Public page: {meta?.publicPath}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label>Small heading</Label>
                  <Input
                    value={doc.label}
                    onChange={(event) =>
                      updateDocument(doc.slug, { label: event.target.value })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Page title</Label>
                  <Input
                    value={doc.title}
                    onChange={(event) =>
                      updateDocument(doc.slug, { title: event.target.value })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Short introduction</Label>
                  <Textarea
                    rows={3}
                    value={doc.description}
                    onChange={(event) =>
                      updateDocument(doc.slug, { description: event.target.value })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Last updated</Label>
                  <Input
                    value={doc.updated}
                    onChange={(event) =>
                      updateDocument(doc.slug, { updated: event.target.value })
                    }
                    placeholder="27 October 2026"
                  />
                </div>
                <RepeatableList
                  title="Sections"
                  items={doc.sections}
                  onChange={(sections) => updateDocument(doc.slug, { sections })}
                  createItem={() => ({
                    key: crypto.randomUUID(),
                    heading: "",
                    paragraphsText: "",
                  })}
                  addLabel="Add section"
                  emptyLabel="No sections yet."
                  getKey={(item) => item.key}
                  renderItem={(item, _index, update) => (
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-col gap-2">
                        <Label>Heading</Label>
                        <Input
                          value={item.heading}
                          onChange={(event) =>
                            update({ heading: event.target.value })
                          }
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label>Paragraphs</Label>
                        <Textarea
                          rows={5}
                          value={item.paragraphsText}
                          onChange={(event) =>
                            update({ paragraphsText: event.target.value })
                          }
                        />
                        <p className="text-xs text-muted-foreground">
                          Separate paragraphs with a blank line.
                        </p>
                      </div>
                    </div>
                  )}
                />
              </CardContent>
            </Card>
          )
        })}
      </PageDocumentShell>
    </div>
  )
}
