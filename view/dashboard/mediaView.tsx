"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { CardGridSkeleton } from "@/components/dashboard/content/load-state"
import { Button } from "@/components/ui/button"
import { ApiError, listMedia, saveReturnPath, type MediaFile } from "@/lib"
import { showNotification } from "@/lib/showNotification"

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

export function MediaView() {
  const router = useRouter()
  const [files, setFiles] = useState<MediaFile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(() => {
    setLoading(true)
    setError("")
    listMedia()
      .then((result) => {
        setFiles(result.files ?? [])
        setError("")
      })
      .catch((caught: unknown) => {
        if (caught instanceof ApiError && caught.statusCode === 401) {
          saveReturnPath()
          router.replace("/auth/signin")
          return
        }
        setError(failure(caught))
        showNotification({ type: "error", message: failure(caught) })
      })
      .finally(() => setLoading(false))
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium tracking-[0.14em] text-muted-foreground uppercase">
          Website files
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Media</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Photographs already uploaded from news, projects, people and page editors.
          Add new images from those editors when you choose a photograph.
        </p>
      </div>

      {error ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm">
          <p>{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setLoading(true)
              void load()
            }}
          >
            Retry
          </Button>
        </div>
      ) : null}

      {loading ? <CardGridSkeleton label="Loading photographs" /> : null}

      {!loading && !error && files.length === 0 ? (
        <div className="rounded-2xl border border-dashed px-6 py-16 text-center">
          <p className="font-medium">No photographs yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload a photograph while editing news, a project, a person or a page.
          </p>
        </div>
      ) : null}

      {!loading && files.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {files.map((file) => (
            <article key={file.id} className="overflow-hidden rounded-2xl border bg-card">
              <div className="aspect-[16/10] bg-muted">
                <img
                  src={file.url}
                  alt={file.alt || "Uploaded photograph"}
                  className="size-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-1 p-4">
                <p className="text-sm font-medium">
                  {file.alt || "No description yet"}
                </p>
                {file.originalName ? (
                  <p className="text-xs text-muted-foreground">{file.originalName}</p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  )
}
