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
import { asRecord, asString } from "@/lib/page-content"
import { confirmPublishSave, isMissingPage, savedForWebsite } from "@/lib/cms"
import { departmentDetailDefaults } from "@/lib/listing-defaults"
import { showNotification } from "@/lib/showNotification"

type FilterDraft = { label: string; value: string }
type StepDraft = { number: string; title: string; description: string }

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

export function DepartmentsChromePageView() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [saving, setSaving] = useState(false)
  const [label, setLabel] = useState("Service Network")
  const [title, setTitle] = useState("Departments")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState<ContentStatus>("DRAFT")
  const [loadedStatus, setLoadedStatus] = useState<ContentStatus | null>(null)
  const [directoryTitle, setDirectoryTitle] = useState("")
  const [searchPlaceholder, setSearchPlaceholder] = useState("")
  const [profileLabel, setProfileLabel] = useState("")
  const [emptyLabel, setEmptyLabel] = useState("")
  const [filters, setFilters] = useState<FilterDraft[]>([])
  const [reachTitle, setReachTitle] = useState("")
  const [reachNotice, setReachNotice] = useState("")
  const [steps, setSteps] = useState<StepDraft[]>([])
  const [ictLabel, setIctLabel] = useState("Department Directory")
  const [ictTitle, setIctTitle] = useState("Information &\nCommunication Technology")
  const [ictDescription, setIctDescription] = useState(
    "Digital strategy, infrastructure, systems support and technology services for council operations."
  )
  const [ictLabelHref, setIctLabelHref] = useState("/government/departments")
  const [detailCopy, setDetailCopy] = useState(departmentDetailDefaults)
  const [restContent, setRestContent] = useState<Record<string, unknown>>({})

  const load = useCallback(() => {
    setLoading(true)
    setLoadError("")
    getPage("departments")
      .then((result) => {
        const page = result.page
        const content = asRecord(page.content)
        const directory = asRecord(content.directory)
        const reach = asRecord(content.reach)
        const ictPage = asRecord(content.ictPage)
        const storedDetail = asRecord(content.detailCopy)
        setLabel(page.label)
        setTitle(page.title)
        setDescription(page.description)
        setStatus(page.status)
        setLoadedStatus(page.status)
        setDirectoryTitle(asString(directory.title))
        setSearchPlaceholder(asString(directory.searchPlaceholder))
        setProfileLabel(asString(directory.profileLabel))
        setEmptyLabel(asString(directory.empty))
        setFilters(
          (Array.isArray(directory.filters) ? directory.filters : []).map(
            (item) => {
              const filter = asRecord(item)
              return {
                label: asString(filter.label),
                value: asString(filter.value),
              }
            },
          ),
        )
        setReachTitle(asString(reach.title))
        setReachNotice(asString(reach.notice))
        setSteps(
          (Array.isArray(reach.steps) ? reach.steps : []).map((item) => {
            const step = asRecord(item)
            return {
              number: asString(step.number),
              title: asString(step.title),
              description: asString(step.description),
            }
          }),
        )
        setIctLabel(asString(ictPage.label, "Department Directory"))
        setIctTitle(
          asString(ictPage.title, "Information &\nCommunication Technology")
        )
        setIctDescription(
          asString(
            ictPage.description,
            "Digital strategy, infrastructure, systems support and technology services for council operations."
          )
        )
        setIctLabelHref(asString(ictPage.labelHref, "/government/departments"))
        setDetailCopy({
          heading: asString(storedDetail.heading, departmentDetailDefaults.heading),
          responsibilitiesHeading: asString(
            storedDetail.responsibilitiesHeading,
            departmentDetailDefaults.responsibilitiesHeading,
          ),
          deskLabel: asString(storedDetail.deskLabel, departmentDetailDefaults.deskLabel),
          headLabel: asString(storedDetail.headLabel, departmentDetailDefaults.headLabel),
          hodProfileHeading: asString(
            storedDetail.hodProfileHeading,
            departmentDetailDefaults.hodProfileHeading,
          ),
          hodMeetHeading: asString(
            storedDetail.hodMeetHeading,
            departmentDetailDefaults.hodMeetHeading,
          ),
          hodPhoneLabel: asString(
            storedDetail.hodPhoneLabel,
            departmentDetailDefaults.hodPhoneLabel,
          ),
          hodViewProfile: asString(
            storedDetail.hodViewProfile,
            departmentDetailDefaults.hodViewProfile,
          ),
          phoneLabel: asString(storedDetail.phoneLabel, departmentDetailDefaults.phoneLabel),
          emailLabel: asString(storedDetail.emailLabel, departmentDetailDefaults.emailLabel),
          newsEyebrow: asString(storedDetail.newsEyebrow, departmentDetailDefaults.newsEyebrow),
          newsHeading: asString(storedDetail.newsHeading, departmentDetailDefaults.newsHeading),
          newsEmpty: asString(storedDetail.newsEmpty, departmentDetailDefaults.newsEmpty),
          newsCta: asString(storedDetail.newsCta, departmentDetailDefaults.newsCta),
          viewAllNews: asString(storedDetail.viewAllNews, departmentDetailDefaults.viewAllNews),
          projectsEyebrow: asString(
            storedDetail.projectsEyebrow,
            departmentDetailDefaults.projectsEyebrow,
          ),
          relatedTitle: asString(storedDetail.relatedTitle, departmentDetailDefaults.relatedTitle),
          profileLabel: asString(storedDetail.profileLabel, departmentDetailDefaults.profileLabel),
        })
        const rest = { ...content }
        delete rest.directory
        delete rest.reach
        delete rest.ictPage
        delete rest.detailCopy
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
      await updatePage("departments", {
        label: label.trim() || "Service Network",
        title: title.trim() || "Departments",
        description: description.trim(),
        status,
        content: {
          ...restContent,
          ictPage: {
            label: ictLabel.trim(),
            title: ictTitle.trim(),
            description: ictDescription.trim(),
            labelHref: ictLabelHref.trim() || "/government/departments",
          },
          detailCopy: Object.fromEntries(
            Object.entries(detailCopy).map(([key, value]) => [key, value.trim()]),
          ),
          directory: {
            title: directoryTitle.trim(),
            searchPlaceholder: searchPlaceholder.trim(),
            profileLabel: profileLabel.trim(),
            empty: emptyLabel.trim(),
            filters: filters
              .map((filter) => ({
                label: filter.label.trim(),
                value: filter.value.trim(),
              }))
              .filter((filter) => filter.label || filter.value),
          },
          reach: {
            title: reachTitle.trim(),
            notice: reachNotice.trim(),
            steps: steps.map((step, index) => ({
              number: step.number.trim() || String(index + 1).padStart(2, "0"),
              title: step.title.trim(),
              description: step.description.trim(),
            })),
          },
        },
      })
      showNotification({
        type: "success",
        message: savedForWebsite("Departments page saved"),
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
      heading="Departments page"
      blurb="Page introduction, filters and reach steps. Individual department profiles are edited separately."
      publicPath="/government/departments"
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
      sidebarNote="Department cards and HOD details live under Department items."
    >
      <Card>
        <CardHeader>
          <CardTitle>Directory headings</CardTitle>
          <CardDescription>Search box and empty-state copy.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label>Directory title</Label>
            <Input
              value={directoryTitle}
              onChange={(event) => setDirectoryTitle(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Search placeholder</Label>
            <Input
              value={searchPlaceholder}
              onChange={(event) => setSearchPlaceholder(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Profile button label</Label>
            <Input
              value={profileLabel}
              onChange={(event) => setProfileLabel(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label>Empty state</Label>
            <Input
              value={emptyLabel}
              onChange={(event) => setEmptyLabel(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <RepeatableList
        title="Directory filters"
        items={filters}
        onChange={setFilters}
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
              <Label>Value</Label>
              <Input
                value={item.value}
                onChange={(event) => update({ value: event.target.value })}
                placeholder="For example: all"
              />
            </div>
          </div>
        )}
      />

      <Card>
        <CardHeader>
          <CardTitle>How to reach a department</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>Section title</Label>
            <Input
              value={reachTitle}
              onChange={(event) => setReachTitle(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Notice</Label>
            <Textarea
              rows={3}
              value={reachNotice}
              onChange={(event) => setReachNotice(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Department page labels</CardTitle>
          <CardDescription>
            Shared headings and buttons on each department profile page.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {(
            [
              ["heading", "Overview heading"],
              ["responsibilitiesHeading", "Responsibilities heading"],
              ["deskLabel", "Desk label"],
              ["headLabel", "Head label"],
              ["hodProfileHeading", "Head profile small heading"],
              ["hodMeetHeading", "Head profile heading"],
              ["hodPhoneLabel", "Head phone label"],
              ["hodViewProfile", "Head profile button"],
              ["phoneLabel", "Phone label"],
              ["emailLabel", "Email label"],
              ["newsEyebrow", "News small heading"],
              ["newsHeading", "News heading"],
              ["newsEmpty", "News empty message"],
              ["newsCta", "News card button"],
              ["viewAllNews", "All news button"],
              ["projectsEyebrow", "Projects small heading"],
              ["relatedTitle", "Other departments heading"],
              ["profileLabel", "Profile button"],
            ] as const
          ).map(([key, fieldLabel]) => (
            <div key={key} className="flex flex-col gap-2">
              <Label>{fieldLabel}</Label>
              <Input
                value={detailCopy[key]}
                onChange={(event) =>
                  setDetailCopy((current) => ({
                    ...current,
                    [key]: event.target.value,
                  }))
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>ICT unit page</CardTitle>
          <CardDescription>
            Introduction shown on the Information and Communication Technology unit page.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>Small heading</Label>
            <Input
              value={ictLabel}
              onChange={(event) => setIctLabel(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Page title</Label>
            <Textarea
              rows={2}
              value={ictTitle}
              onChange={(event) => setIctTitle(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Short introduction</Label>
            <Textarea
              rows={3}
              value={ictDescription}
              onChange={(event) => setIctDescription(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Small heading link</Label>
            <Input
              value={ictLabelHref}
              onChange={(event) => setIctLabelHref(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <RepeatableList
        title="Reach steps"
        items={steps}
        onChange={setSteps}
        createItem={() => ({ number: "", title: "", description: "" })}
        addLabel="Add step"
        renderItem={(item, _index, update) => (
          <div className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-[120px_minmax(0,1fr)]">
              <div className="flex flex-col gap-2">
                <Label>Number</Label>
                <Input
                  value={item.number}
                  onChange={(event) => update({ number: event.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Title</Label>
                <Input
                  value={item.title}
                  onChange={(event) => update({ title: event.target.value })}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Description</Label>
              <Textarea
                rows={3}
                value={item.description}
                onChange={(event) =>
                  update({ description: event.target.value })
                }
              />
            </div>
          </div>
        )}
      />
    </PageDocumentShell>
  )
}
