"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"

import { PageDocumentShell } from "@/components/dashboard/content/page-document-shell"
import {
  ApiError,
  getPage,
  saveReturnPath,
  updatePage,
  type ContentStatus,
  type SitePageKey,
} from "@/lib"
import { confirmPublishSave, isMissingPage, savedForWebsite } from "@/lib/cms"
import { showNotification } from "@/lib/showNotification"

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

export function PageIntroView({
  pageKey,
  heading,
  blurb,
  publicPath,
  defaultLabel,
  defaultTitle,
  defaultDescription,
}: {
  pageKey: SitePageKey | string
  heading: string
  blurb: string
  publicPath: string
  defaultLabel: string
  defaultTitle: string
  defaultDescription: string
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

  const load = useCallback(() => {
    getPage(pageKey)
      .then((result) => {
        const page = result.page
        setLabel(page.label || defaultLabel)
        setTitle(page.title || defaultTitle)
        setDescription(page.description || defaultDescription)
        setStatus(page.status)
        setLoadedStatus(page.status)
        setContent(
          page.content && typeof page.content === "object" && !Array.isArray(page.content)
            ? { ...(page.content as Record<string, unknown>) }
            : {}
        )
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
        if (isMissingPage(caught)) {
          setLoadError("")
          return
        }
        setLoadError(failure(caught))
      })
      .finally(() => setLoading(false))
  }, [defaultDescription, defaultLabel, defaultTitle, pageKey, router])

  useEffect(() => {
    void load()
  }, [load])

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!confirmPublishSave(loadedStatus, status)) return
    setSaving(true)
    try {
      await updatePage(pageKey, {
        label: label.trim() || defaultLabel,
        title: title.trim() || defaultTitle,
        description: description.trim(),
        status,
        content,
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
        heading={heading}
        blurb={blurb}
        publicPath={publicPath}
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
      />
    </div>
  )
}
