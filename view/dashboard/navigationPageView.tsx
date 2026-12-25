"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"

import { PageDocumentShell } from "@/components/dashboard/content/page-document-shell"
import { RepeatableList } from "@/components/dashboard/content/repeatable-list"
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
import {
  ApiError,
  getPage,
  saveReturnPath,
  updatePage,
  type ContentStatus,
} from "@/lib"
import { asRecord, asString } from "@/lib/page-content"
import { confirmPublishSave, isMissingPage, savedForWebsite } from "@/lib/cms"
import { showNotification } from "@/lib/showNotification"

type LinkDraft = { key: string; label: string; href: string }
type NavDraft = {
  key: string
  label: string
  href: string
  children: LinkDraft[]
}

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

function readChildren(children: unknown): LinkDraft[] {
  if (!Array.isArray(children)) return []
  return children.map((item) => {
    const link = asRecord(item)
    return {
      key: crypto.randomUUID(),
      label: asString(link.label),
      href: asString(link.href),
    }
  })
}

export function NavigationPageView() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [saving, setSaving] = useState(false)
  const [label, setLabel] = useState("Header")
  const [title, setTitle] = useState("Primary navigation")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState<ContentStatus>("DRAFT")
  const [loadedStatus, setLoadedStatus] = useState<ContentStatus | null>(null)
  const [primary, setPrimary] = useState<NavDraft[]>([])
  const [restContent, setRestContent] = useState<Record<string, unknown>>({})

  const load = useCallback(() => {
    setLoading(true)
    setLoadError("")
    getPage("navigation")
      .then((result) => {
        const page = result.page
        const content = asRecord(page.content)
        setLabel(page.label)
        setTitle(page.title)
        setDescription(page.description)
        setStatus(page.status)
        setLoadedStatus(page.status)
        setPrimary(
          (Array.isArray(content.primary) ? content.primary : []).map(
            (item, index) => {
              const nav = asRecord(item)
              return {
                key: `nav-${index}-${asString(nav.label)}`,
                label: asString(nav.label),
                href: asString(nav.href),
                children: readChildren(nav.children),
              }
            },
          ),
        )
        const { primary: _primary, ...rest } = content
        setRestContent(rest)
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

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!confirmPublishSave(loadedStatus, status)) return
    setSaving(true)
    try {
      await updatePage("navigation", {
        label: label.trim() || "Header",
        title: title.trim() || "Primary navigation",
        description: description.trim(),
        status,
        content: {
          ...restContent,
          primary: primary.map((item) => {
            const children = item.children
              .map((child) => ({
                label: child.label.trim(),
                href: child.href.trim(),
              }))
              .filter((child) => child.label || child.href)
            if (children.length) {
              return {
                label: item.label.trim(),
                children,
              }
            }
            return {
              label: item.label.trim(),
              href: item.href.trim() || "/",
            }
          }),
        },
      })
      showNotification({
        type: "success",
        message: savedForWebsite("Header saved"),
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
      heading="Header / navigation"
      blurb="Primary nav links and dropdown menus shown in the site header."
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
      <RepeatableList
        title="Primary navigation"
        description="Top-level items. For a dropdown, leave the link blank and add child links below."
        items={primary}
        onChange={setPrimary}
        createItem={() => ({
          key: crypto.randomUUID(),
          label: "",
          href: "/",
          children: [],
        })}
        addLabel="Add nav item"
        getKey={(item) => item.key}
        renderItem={(item, _index, update) => (
          <div className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label>Label</Label>
                <Input
                  value={item.label}
                  onChange={(event) => update({ label: event.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Link (leave blank for a dropdown)</Label>
                <Input
                  value={item.href}
                  onChange={(event) => update({ href: event.target.value })}
                  placeholder="/about"
                />
              </div>
            </div>
            <div className="flex flex-col gap-3 rounded-xl border bg-background p-3">
              <div className="flex items-center justify-between gap-2">
                <Label>Dropdown links</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    update({
                      children: [
                        ...item.children,
                        { key: crypto.randomUUID(), label: "", href: "/" },
                      ],
                    })
                  }
                >
                  Add dropdown link
                </Button>
              </div>
              {item.children.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No dropdown links. This item opens its own page.
                </p>
              ) : (
                item.children.map((child, childIndex) => (
                  <div key={child.key} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                    <div className="flex flex-col gap-2">
                      <Label>Label</Label>
                      <Input
                        value={child.label}
                        onChange={(event) =>
                          update({
                            children: item.children.map((entry) =>
                              entry.key === child.key
                                ? { ...entry, label: event.target.value }
                                : entry,
                            ),
                          })
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label>Link</Label>
                      <Input
                        value={child.href}
                        onChange={(event) =>
                          update({
                            children: item.children.map((entry) =>
                              entry.key === child.key
                                ? { ...entry, href: event.target.value }
                                : entry,
                            ),
                          })
                        }
                        placeholder="/about"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          update({
                            children: item.children.filter(
                              (entry) => entry.key !== child.key,
                            ),
                          })
                        }
                      >
                        Remove
                      </Button>
                    </div>
                    <p className="sr-only">Dropdown link {childIndex + 1}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      />

      <Card>
        <CardHeader>
          <CardTitle>Tip</CardTitle>
          <CardDescription>
            Keep Home, Government, Wards, Services, News and Contact as the core set unless the public IA changes.
          </CardDescription>
        </CardHeader>
        <CardContent />
      </Card>
    </PageDocumentShell>
  )
}
