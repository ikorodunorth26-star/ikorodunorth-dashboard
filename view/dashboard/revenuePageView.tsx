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
import { confirmPublishSave, savedForWebsite } from "@/lib/cms"
import { asRecord, asString } from "@/lib/page-content"
import { showNotification } from "@/lib/showNotification"

type LookupDraft = { key: string; id: string; label: string; placeholder: string }
type ActionDraft = { key: string; intent: string; title: string; description: string }
type StepDraft = { key: string; label: string; title: string; description: string }
type QuestionDraft = { key: string; question: string; answer: string }

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

const defaultLookups: LookupDraft[] = [
  {
    key: "notice",
    id: "notice",
    label: "Pay a notice",
    placeholder: "Enter demand notice number, RIN or receipt number",
  },
  { key: "bills", id: "bills", label: "Check my bills", placeholder: "Enter your RIN" },
  {
    key: "receipt",
    id: "receipt",
    label: "Verify a payment",
    placeholder: "Enter your receipt number",
  },
]

export function RevenuePageView() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [label, setLabel] = useState("Revenue")
  const [title, setTitle] = useState("Pay your levies and fees online")
  const [description, setDescription] = useState(
    "Pay a demand notice, check what you owe or confirm a receipt is genuine."
  )
  const [status, setStatus] = useState<ContentStatus>("DRAFT")
  const [loadedStatus, setLoadedStatus] = useState<ContentStatus | null>(null)
  const [heroKicker, setHeroKicker] = useState("Official Revenue Portal")
  const [heroHeading, setHeroHeading] = useState(
    "Pay your levies and fees online, simply and securely."
  )
  const [heroDescription, setHeroDescription] = useState(
    "Pay a demand notice, check what you owe or confirm a receipt is genuine, all in one place for Ikorodu North LCDA."
  )
  const [officeEmail, setOfficeEmail] = useState("revenue@ikorodunorthlcda.lg.gov.ng")
  const [lookups, setLookups] = useState<LookupDraft[]>(defaultLookups)
  const [actions, setActions] = useState<ActionDraft[]>([])
  const [steps, setSteps] = useState<StepDraft[]>([])
  const [questions, setQuestions] = useState<QuestionDraft[]>([])
  const [restContent, setRestContent] = useState<Record<string, unknown>>({})

  const load = useCallback(() => {
    getPage("revenue")
      .then((result) => {
        const page = result.page
        const content = asRecord(page.content)
        const hero = asRecord(content.hero)
        setLabel(page.label || "Revenue")
        setTitle(page.title || "Pay your levies and fees online")
        setDescription(page.description)
        setStatus(page.status)
        setLoadedStatus(page.status)
        setHeroKicker(asString(hero.kicker, "Official Revenue Portal"))
        setHeroHeading(
          asString(
            hero.heading,
            "Pay your levies and fees online, simply and securely."
          )
        )
        setHeroDescription(asString(hero.description))
        setOfficeEmail(
          asString(content.officeEmail, "revenue@ikorodunorthlcda.lg.gov.ng")
        )
        const lookupItems = Array.isArray(content.lookupTabs)
          ? content.lookupTabs
          : []
        setLookups(
          lookupItems.length
            ? lookupItems.map((item, index) => {
                const tab = asRecord(item)
                return {
                  key: `lookup-${index}`,
                  id: asString(tab.id, `tab-${index}`),
                  label: asString(tab.label),
                  placeholder: asString(tab.placeholder),
                }
              })
            : defaultLookups
        )
        setActions(
          (Array.isArray(content.actions) ? content.actions : []).map(
            (item, index) => {
              const action = asRecord(item)
              return {
                key: `action-${index}`,
                intent: asString(action.intent, "notice"),
                title: asString(action.title),
                description: asString(action.description),
              }
            }
          )
        )
        setSteps(
          (Array.isArray(content.steps) ? content.steps : []).map((item, index) => {
            const step = asRecord(item)
            return {
              key: `step-${index}`,
              label: asString(step.label, `STEP ${index + 1}`),
              title: asString(step.title),
              description: asString(step.description),
            }
          })
        )
        setQuestions(
          (Array.isArray(content.questions) ? content.questions : []).map(
            (item, index) => {
              const question = asRecord(item)
              return {
                key: `question-${index}`,
                question: asString(question.question),
                answer: asString(question.answer),
              }
            }
          )
        )
        const rest = { ...content }
        delete rest.hero
        delete rest.officeEmail
        delete rest.lookupTabs
        delete rest.actions
        delete rest.steps
        delete rest.questions
        setRestContent(rest)
        setLoadError("")
      })
      .catch((caught: unknown) => {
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
    setSaving(true)
    try {
      await updatePage("revenue", {
        label: label.trim() || "Revenue",
        title: title.trim() || heroHeading.trim() || "Revenue",
        description: description.trim(),
        status,
        content: {
          ...restContent,
          hero: {
            kicker: heroKicker.trim(),
            heading: heroHeading.trim(),
            description: heroDescription.trim(),
          },
          officeEmail: officeEmail.trim(),
          lookupTabs: lookups.map((tab) => ({
            id: tab.id.trim() || tab.key,
            label: tab.label.trim(),
            placeholder: tab.placeholder.trim(),
          })),
          actions: actions.map((action) => ({
            intent: action.intent.trim() || "notice",
            title: action.title.trim(),
            description: action.description.trim(),
          })),
          steps: steps.map((step, index) => ({
            label: step.label.trim() || `STEP ${index + 1}`,
            title: step.title.trim(),
            description: step.description.trim(),
          })),
          questions: questions
            .map((item) => ({
              question: item.question.trim(),
              answer: item.answer.trim() || undefined,
            }))
            .filter((item) => item.question),
        },
      })
      showNotification({
        type: "success",
        message: savedForWebsite("Revenue page saved"),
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
        heading="Revenue page"
        blurb="Edit the public revenue page copy: welcome text, payment actions, steps and questions."
        publicPath="/revenue"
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
        <Card>
          <CardHeader>
            <CardTitle>Welcome banner</CardTitle>
            <CardDescription>The green heading visitors see first.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>Small heading</Label>
              <Input
                value={heroKicker}
                onChange={(event) => setHeroKicker(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Banner title</Label>
              <Textarea
                rows={2}
                value={heroHeading}
                onChange={(event) => setHeroHeading(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Short introduction</Label>
              <Textarea
                rows={3}
                value={heroDescription}
                onChange={(event) => setHeroDescription(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Revenue office email</Label>
              <Input
                value={officeEmail}
                onChange={(event) => setOfficeEmail(event.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <RepeatableList
          title="Lookup tabs"
          description="The three ways a resident can look up a bill."
          items={lookups}
          onChange={setLookups}
          createItem={() => ({
            key: crypto.randomUUID(),
            id: "notice",
            label: "",
            placeholder: "",
          })}
          addLabel="Add lookup tab"
          getKey={(item) => item.key}
          renderItem={(item, _index, update) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label>Tab name</Label>
                <Input
                  value={item.label}
                  onChange={(event) => update({ label: event.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Hint text</Label>
                <Input
                  value={item.placeholder}
                  onChange={(event) => update({ placeholder: event.target.value })}
                />
              </div>
            </div>
          )}
        />

        <RepeatableList
          title="Payment actions"
          items={actions}
          onChange={setActions}
          createItem={() => ({
            key: crypto.randomUUID(),
            intent: "notice",
            title: "",
            description: "",
          })}
          addLabel="Add action"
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

        <RepeatableList
          title="How it works"
          items={steps}
          onChange={setSteps}
          createItem={() => ({
            key: crypto.randomUUID(),
            label: "",
            title: "",
            description: "",
          })}
          addLabel="Add step"
          getKey={(item) => item.key}
          renderItem={(item, _index, update) => (
            <div className="flex flex-col gap-3">
              <div className="grid gap-3 sm:grid-cols-[140px_minmax(0,1fr)]">
                <div className="flex flex-col gap-2">
                  <Label>Step label</Label>
                  <Input
                    value={item.label}
                    onChange={(event) => update({ label: event.target.value })}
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
                  onChange={(event) => update({ description: event.target.value })}
                />
              </div>
            </div>
          )}
        />

        <RepeatableList
          title="Questions"
          items={questions}
          onChange={setQuestions}
          createItem={() => ({
            key: crypto.randomUUID(),
            question: "",
            answer: "",
          })}
          addLabel="Add question"
          getKey={(item) => item.key}
          renderItem={(item, _index, update) => (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-2">
                <Label>Question</Label>
                <Input
                  value={item.question}
                  onChange={(event) => update({ question: event.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Answer</Label>
                <Textarea
                  rows={3}
                  value={item.answer}
                  onChange={(event) => update({ answer: event.target.value })}
                />
              </div>
            </div>
          )}
        />
      </PageDocumentShell>
    </div>
  )
}
