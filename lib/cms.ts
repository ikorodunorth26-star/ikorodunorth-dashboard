import { ApiError } from "./api/client"
import { publicSiteUrl } from "./brand"
import type { ContentStatus } from "./api/content"

export function isMissingPage(error: unknown) {
  return error instanceof ApiError && error.statusCode === 404
}

export function isUnstoredPage(error: unknown) {
  return (
    isMissingPage(error) ||
    (error instanceof ApiError &&
      error.statusCode === 400 &&
      /page key is not valid/i.test(error.message))
  )
}

export const WEBSITE_UPDATED_MESSAGE = "The website updates automatically."

export function contentStatusLabel(status: ContentStatus) {
  switch (status) {
    case "DRAFT":
      return "Draft"
    case "PUBLISHED":
      return "Published"
    default: {
      const exhaustive: never = status
      return exhaustive
    }
  }
}

export function savedForWebsite(action: string) {
  return `${action}. ${WEBSITE_UPDATED_MESSAGE}`
}

export function confirmPublishSave(
  previous: ContentStatus | null,
  next: ContentStatus
) {
  if (next === "PUBLISHED") {
    return window.confirm("Publish this to the website?")
  }
  if (previous === "PUBLISHED" && next === "DRAFT") {
    return window.confirm("Unpublish this from the website?")
  }
  return true
}

export function confirmUnpublish() {
  return window.confirm("Unpublish this from the website?")
}

export function publicPageUrl(path: string) {
  if (!path || path === "/") return `${publicSiteUrl}/`
  return `${publicSiteUrl}${path.startsWith("/") ? path : `/${path}`}`
}

export const imageFocusChoices = [
  { value: "centre", label: "Centre", className: "object-cover object-center" },
  { value: "higher", label: "Higher", className: "object-cover object-top" },
  { value: "lower", label: "Lower", className: "object-cover object-bottom" },
  { value: "left", label: "Left", className: "object-cover object-left" },
  { value: "right", label: "Right", className: "object-cover object-right" },
] as const

export type ImageFocusChoice = (typeof imageFocusChoices)[number]["value"]

export function imageFocusFromClass(className: string): ImageFocusChoice {
  const value = className.toLowerCase()
  if (
    value.includes("object-top") ||
    value.includes("center_2") ||
    value.includes("center_3") ||
    value.includes("center_4")
  ) {
    return "higher"
  }
  if (
    value.includes("object-bottom") ||
    value.includes("center_6") ||
    value.includes("center_7")
  ) {
    return "lower"
  }
  if (
    value.includes("object-left") ||
    value.includes("24%") ||
    /object-\[[^\]]*left/.test(value)
  ) {
    return "left"
  }
  if (
    value.includes("object-right") ||
    value.includes("68%") ||
    /object-\[[^\]]*right/.test(value)
  ) {
    return "right"
  }
  return "centre"
}

export function imageFocusClassName(choice: ImageFocusChoice) {
  switch (choice) {
    case "centre":
      return "object-cover object-center"
    case "higher":
      return "object-cover object-top"
    case "lower":
      return "object-cover object-bottom"
    case "left":
      return "object-cover object-left"
    case "right":
      return "object-cover object-right"
    default: {
      const exhaustive: never = choice
      return exhaustive
    }
  }
}

export const departmentIconLabels: Record<string, string> = {
  userRoundCog: "Staff with a gear",
  coins: "Coins",
  heartPulse: "Heart and pulse",
  graduationCap: "Graduation cap",
  clipboardCheck: "Checklist",
  shieldCheck: "Shield",
  store: "Market stall",
  userRound: "Person",
  landmark: "Council building",
  compass: "Compass",
  bookOpen: "Open book",
  messageSquare: "Speech bubble",
  fileCheck: "Checked document",
  fileText: "Document",
  receiptText: "Receipt",
  files: "Files",
}

export function departmentIconLabel(icon: string) {
  return departmentIconLabels[icon] ?? icon
}
