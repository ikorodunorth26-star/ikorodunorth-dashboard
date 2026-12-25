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
import { asRecord, asString } from "@/lib/page-content"
import { CopyFieldsCard, readCopyDefaults, trimCopy } from "@/components/dashboard/content/copy-fields-card"
import { revenueCopyDefaults } from "@/lib/listing-defaults"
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

const defaultActions: ActionDraft[] = [
  {
    key: "action-notice",
    intent: "notice",
    title: "Pay a demand notice",
    description: "Enter the number on your demand notice and pay your bill securely online.",
  },
  {
    key: "action-bills",
    intent: "bills",
    title: "Check my bills",
    description: "Use your RIN to see your demand notices, balances and due dates.",
  },
  {
    key: "action-receipt",
    intent: "receipt",
    title: "Verify a payment",
    description: "Confirm a payment is genuine using the receipt number on the receipt.",
  },
]

const defaultSteps: StepDraft[] = [
  {
    key: "step-1",
    label: "STEP 1",
    title: "Find your notice",
    description: "Locate the demand notice number or RIN on the notice delivered to your property.",
  },
  {
    key: "step-2",
    label: "STEP 2",
    title: "Review your bill",
    description: "Check the revenue type, amount, period and due date before you pay.",
  },
  {
    key: "step-3",
    label: "STEP 3",
    title: "Pay securely",
    description: "Choose card, bank transfer or USSD and complete your payment.",
  },
  {
    key: "step-4",
    label: "STEP 4",
    title: "Get your receipt",
    description: "Receive a receipt by SMS and email, and download a printable copy.",
  },
]

const defaultQuestions: QuestionDraft[] = [
  {
    key: "question-1",
    question: "What is a demand notice and why did I receive one?",
    answer: "[Answer to be provided by the Revenue Office.]",
  },
  { key: "question-2", question: "I have lost my demand notice. How can I pay?", answer: "" },
  { key: "question-3", question: "How do I get my receipt after paying?", answer: "" },
  { key: "question-4", question: "How can I check that a receipt is genuine?", answer: "" },
  { key: "question-5", question: "What happens if I pay after the due date?", answer: "" },
]

const paymentChoices = [
  { value: "notice", label: "Pay a notice" },
  { value: "bills", label: "Check my bills" },
  { value: "receipt", label: "Verify a payment" },
] as const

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
  const [actions, setActions] = useState<ActionDraft[]>(defaultActions)
  const [steps, setSteps] = useState<StepDraft[]>(defaultSteps)
  const [questions, setQuestions] = useState<QuestionDraft[]>(defaultQuestions)
  const [restContent, setRestContent] = useState<Record<string, unknown>>({})
  const [copy, setCopy] = useState(revenueCopyDefaults)

  const load = useCallback(() => {
    setLoading(true)
    setLoadError("")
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
        const actionItems = Array.isArray(content.actions) ? content.actions : []
        setActions(
          actionItems.length
            ? actionItems.map((item, index) => {
                const action = asRecord(item)
                return {
                  key: `action-${index}`,
                  intent: asString(action.intent, "notice"),
                  title: asString(action.title),
                  description: asString(action.description),
                }
              })
            : defaultActions
        )
        const stepItems = Array.isArray(content.steps) ? content.steps : []
        setSteps(
          stepItems.length
            ? stepItems.map((item, index) => {
                const step = asRecord(item)
                return {
                  key: `step-${index}`,
                  label: asString(step.label, `STEP ${index + 1}`),
                  title: asString(step.title),
                  description: asString(step.description),
                }
              })
            : defaultSteps
        )
        const questionItems = Array.isArray(content.questions) ? content.questions : []
        setQuestions(
          questionItems.length
            ? questionItems.map((item, index) => {
                const question = asRecord(item)
                return {
                  key: `question-${index}`,
                  question: asString(question.question),
                  answer: asString(question.answer),
                }
              })
            : defaultQuestions
        )
        const rest = { ...content }
        delete rest.hero
        delete rest.officeEmail
        delete rest.lookupTabs
        delete rest.actions
        delete rest.steps
        delete rest.questions
        delete rest.copy
        setCopy(readCopyDefaults(content.copy, revenueCopyDefaults))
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
          copy: trimCopy(copy),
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
      showNotification({ type: "error", message: failure(caught) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageDocumentShell
        heading="Revenue page"
        blurb="Edit the public revenue page copy: welcome text, payment actions, steps and questions."
        publicPath="/revenue"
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
                <Label>Payment type</Label>
                <select
                  className="h-10 rounded-md border bg-background px-3 text-sm"
                  value={item.intent}
                  onChange={(event) => update({ intent: event.target.value })}
                >
                  {paymentChoices.map((choice) => (
                    <option key={choice.value} value={choice.value}>
                      {choice.label}
                    </option>
                  ))}
                </select>
              </div>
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
        <CopyFieldsCard
          title="Revenue page wording"
          description="Headings, payment notes and office details that sit around the payment tools."
          fields={[
            { key: "actionsHeading", label: "Actions heading" },
            { key: "continueLabel", label: "Continue button" },
            { key: "featureSecureTitle", label: "Secure payments title" },
            { key: "featureSecureDescription", label: "Secure payments text", multiline: true },
            { key: "featureReceiptTitle", label: "Instant receipts title" },
            { key: "featureReceiptDescription", label: "Instant receipts text", multiline: true },
            { key: "featureAlwaysTitle", label: "Always available title" },
            { key: "featureAlwaysDescription", label: "Always available text", multiline: true },
            { key: "stepsEyebrow", label: "Steps small heading" },
            { key: "stepsHeading", label: "Steps heading" },
            { key: "helpEyebrow", label: "Help small heading" },
            { key: "helpHeading", label: "Help heading" },
            { key: "noticeTitle", label: "Notice number title" },
            { key: "noticeDescription", label: "Notice number text", multiline: true },
            { key: "rinTitle", label: "RIN title" },
            { key: "rinDescription", label: "RIN text", multiline: true },
            { key: "faqHeading", label: "FAQ heading" },
            { key: "officeEyebrow", label: "Office small heading" },
            { key: "officeHeading", label: "Office heading" },
            { key: "officeDescription", label: "Office description", multiline: true },
            { key: "addressLabel", label: "Address label" },
            { key: "phoneLabel", label: "Phone label" },
            { key: "emailLabel", label: "Email label" },
            { key: "hoursLabel", label: "Hours label" },
            { key: "officeAddress", label: "Office address", multiline: true },
            { key: "officePhone", label: "Office phone" },
            { key: "officeHours", label: "Office hours" },
          ]}
          values={copy}
          onChange={(key, value) => setCopy((current) => ({ ...current, [key]: value }))}
        />
      </PageDocumentShell>
    </div>
  )
}
