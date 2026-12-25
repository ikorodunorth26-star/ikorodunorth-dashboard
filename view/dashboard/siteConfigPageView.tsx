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
import {
  ApiError,
  getPage,
  saveReturnPath,
  updatePage,
  type ContentStatus,
} from "@/lib"
import { asRecord, asString } from "@/lib/page-content"
import { confirmPublishSave, isMissingPage, savedForWebsite } from "@/lib/cms"
import { profileCopyDefaults, relatedWorkDefaults, seoCopyDefaults, wardCopyDefaults } from "@/lib/listing-defaults"
import { CopyFieldsCard, readCopyDefaults, trimCopy } from "@/components/dashboard/content/copy-fields-card"
import { showNotification } from "@/lib/showNotification"

type PhoneDraft = { label: string; href: string }
type SocialDraft = { id: string; label: string; handle: string; href: string }

function failure(error: unknown): string {
  return error instanceof ApiError ? error.message : "Request failed"
}

export function SiteConfigPageView() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [saving, setSaving] = useState(false)
  const [label, setLabel] = useState("Site settings")
  const [title, setTitle] = useState("Shared site settings")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState<ContentStatus>("DRAFT")
  const [loadedStatus, setLoadedStatus] = useState<ContentStatus | null>(null)
  const [phones, setPhones] = useState<PhoneDraft[]>([])
  const [generalEmail, setGeneralEmail] = useState("")
  const [adminEmail, setAdminEmail] = useState("")
  const [address, setAddress] = useState("")
  const [officeHours, setOfficeHours] = useState("")
  const [facebookUrl, setFacebookUrl] = useState("")
  const [socialLinks, setSocialLinks] = useState<SocialDraft[]>([])
  const [profileCopy, setProfileCopy] = useState(profileCopyDefaults)
  const [relatedWork, setRelatedWork] = useState(relatedWorkDefaults)
  const [wardCopy, setWardCopy] = useState(wardCopyDefaults)
  const [seo, setSeo] = useState(seoCopyDefaults)
  const [restContent, setRestContent] = useState<Record<string, unknown>>({})

  const load = useCallback(() => {
    setLoading(true)
    setLoadError("")
    getPage("site_config")
      .then((result) => {
        const page = result.page
        const content = asRecord(page.content)
        const emails = asRecord(content.emails)
        setLabel(page.label)
        setTitle(page.title)
        setDescription(page.description)
        setStatus(page.status)
        setLoadedStatus(page.status)
        setPhones(
          (Array.isArray(content.phones) ? content.phones : []).map((item) => {
            const phone = asRecord(item)
            return { label: asString(phone.label), href: asString(phone.href) }
          }),
        )
        setGeneralEmail(asString(emails.general))
        setAdminEmail(asString(emails.administrative))
        setAddress(asString(content.address))
        setOfficeHours(asString(content.officeHours))
        setFacebookUrl(asString(content.facebookUrl))
        const storedProfile = asRecord(content.profileCopy)
        setProfileCopy({
          label: asString(storedProfile.label, profileCopyDefaults.label),
          biographyHeading: asString(
            storedProfile.biographyHeading,
            profileCopyDefaults.biographyHeading,
          ),
          highlightsHeading: asString(
            storedProfile.highlightsHeading,
            profileCopyDefaults.highlightsHeading,
          ),
          contactHeading: asString(
            storedProfile.contactHeading,
            profileCopyDefaults.contactHeading,
          ),
          emailLabel: asString(storedProfile.emailLabel, profileCopyDefaults.emailLabel),
          phoneLabel: asString(storedProfile.phoneLabel, profileCopyDefaults.phoneLabel),
          contactEmpty: asString(storedProfile.contactEmpty, profileCopyDefaults.contactEmpty),
          backLabel: asString(storedProfile.backLabel, profileCopyDefaults.backLabel),
          viewProfile: asString(storedProfile.viewProfile, profileCopyDefaults.viewProfile),
          departmentLabel: asString(
            storedProfile.departmentLabel,
            profileCopyDefaults.departmentLabel,
          ),
        })
        const storedRelated = asRecord(content.relatedWork)
        setRelatedWork({
          wardProjectsTitle: asString(
            storedRelated.wardProjectsTitle,
            relatedWorkDefaults.wardProjectsTitle,
          ),
          wardNewsTitle: asString(storedRelated.wardNewsTitle, relatedWorkDefaults.wardNewsTitle),
          wardDesksTitle: asString(
            storedRelated.wardDesksTitle,
            relatedWorkDefaults.wardDesksTitle,
          ),
          wardEmpty: asString(storedRelated.wardEmpty, relatedWorkDefaults.wardEmpty),
          wardEyebrow: asString(storedRelated.wardEyebrow, relatedWorkDefaults.wardEyebrow),
          departmentProjectsTitle: asString(
            storedRelated.departmentProjectsTitle,
            relatedWorkDefaults.departmentProjectsTitle,
          ),
          departmentNewsTitle: asString(
            storedRelated.departmentNewsTitle,
            relatedWorkDefaults.departmentNewsTitle,
          ),
          departmentEmpty: asString(
            storedRelated.departmentEmpty,
            relatedWorkDefaults.departmentEmpty,
          ),
          communitiesLabel: asString(
            storedRelated.communitiesLabel,
            relatedWorkDefaults.communitiesLabel,
          ),
          departmentsLabel: asString(
            storedRelated.departmentsLabel,
            relatedWorkDefaults.departmentsLabel,
          ),
          viewProject: asString(storedRelated.viewProject, relatedWorkDefaults.viewProject),
          readStory: asString(storedRelated.readStory, relatedWorkDefaults.readStory),
          viewDepartment: asString(
            storedRelated.viewDepartment,
            relatedWorkDefaults.viewDepartment,
          ),
          viewWard: asString(storedRelated.viewWard, relatedWorkDefaults.viewWard),
          viewAllProjects: asString(
            storedRelated.viewAllProjects,
            relatedWorkDefaults.viewAllProjects,
          ),
          viewAllNews: asString(storedRelated.viewAllNews, relatedWorkDefaults.viewAllNews),
          galleryLabel: asString(storedRelated.galleryLabel, relatedWorkDefaults.galleryLabel),
        })
        const rest = { ...content }
        delete rest.phones
        delete rest.emails
        delete rest.address
        delete rest.officeHours
        delete rest.facebookUrl
        delete rest.socialLinks
        setWardCopy(readCopyDefaults(content.wardCopy, wardCopyDefaults))
        setSeo(readCopyDefaults(content.seo, seoCopyDefaults))
        delete rest.profileCopy
        delete rest.relatedWork
        delete rest.wardCopy
        delete rest.seo
        setRestContent(rest)
        setSocialLinks(
          (Array.isArray(content.socialLinks) ? content.socialLinks : []).map(
            (item) => {
              const link = asRecord(item)
              return {
                id: asString(link.id, "facebook"),
                label: asString(link.label, "Facebook"),
                handle: asString(link.handle),
                href: asString(link.href),
              }
            },
          ),
        )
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
      const cleanedSocial = socialLinks
        .map((link) => ({
          id: link.id.trim() || "facebook",
          label: link.label.trim() || "Facebook",
          handle: link.handle.trim(),
          href: link.href.trim(),
        }))
        .filter((link) => link.href)
      await updatePage("site_config", {
        label: label.trim() || "Site settings",
        title: title.trim() || "Shared site settings",
        description: description.trim(),
        status,
        content: {
          ...restContent,
          phones: phones
            .map((phone) => ({
              label: phone.label.trim(),
              href: phone.href.trim(),
            }))
            .filter((phone) => phone.label || phone.href),
          emails: {
            general: generalEmail.trim(),
            administrative: adminEmail.trim(),
          },
          address: address.trim(),
          officeHours: officeHours.trim(),
          facebookUrl:
            facebookUrl.trim() ||
            cleanedSocial.find((link) => link.id === "facebook")?.href ||
            "",
          socialLinks: cleanedSocial,
          profileCopy: Object.fromEntries(
            Object.entries(profileCopy).map(([key, value]) => [key, value.trim()]),
          ),
          relatedWork: Object.fromEntries(
            Object.entries(relatedWork).map(([key, value]) => [key, value.trim()]),
          ),
          wardCopy: trimCopy(wardCopy),
          seo: trimCopy(seo),
        },
      })
      showNotification({
        type: "success",
        message: savedForWebsite("Site settings saved"),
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
      heading="Site settings"
      blurb="Shared phones, emails, address and social links used across contact, header and footer."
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
      sidebarNote="These details appear on contact, header and footer. After you save published content, the website updates automatically."
    >
      <RepeatableList
        title="Shared phones"
        items={phones}
        onChange={setPhones}
        createItem={() => ({ label: "", href: "tel:" })}
        addLabel="Add phone"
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
              <Label>Tel link</Label>
              <Input
                value={item.href}
                onChange={(event) => update({ href: event.target.value })}
              />
            </div>
          </div>
        )}
      />

      <Card>
        <CardHeader>
          <CardTitle>Shared emails & location</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>General email</Label>
            <Input
              value={generalEmail}
              onChange={(event) => setGeneralEmail(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Administrative email</Label>
            <Input
              value={adminEmail}
              onChange={(event) => setAdminEmail(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label>Address</Label>
            <Input
              value={address}
              onChange={(event) => setAddress(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label>Office hours</Label>
            <Input
              value={officeHours}
              onChange={(event) => setOfficeHours(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Profile page labels</CardTitle>
          <CardDescription>Shared headings on public officer profiles.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {(
            [
              ["label", "Small heading"],
              ["biographyHeading", "Biography heading"],
              ["highlightsHeading", "Highlights heading"],
              ["contactHeading", "Contact heading"],
              ["emailLabel", "Email label"],
              ["phoneLabel", "Phone label"],
              ["contactEmpty", "Empty contact message"],
              ["viewProfile", "View profile button"],
              ["departmentLabel", "Department label"],
            ] as const
          ).map(([key, fieldLabel]) => (
            <div key={key} className="flex flex-col gap-2">
              <Label>{fieldLabel}</Label>
              <Input
                value={profileCopy[key]}
                onChange={(event) =>
                  setProfileCopy((current) => ({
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
          <CardTitle>Related work labels</CardTitle>
          <CardDescription>
            Shared headings on ward, department, news and project pages.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {(
            [
              ["communitiesLabel", "Communities label"],
              ["departmentsLabel", "Council desks label"],
              ["wardEyebrow", "Ward related small heading"],
              ["wardNewsTitle", "Ward news heading"],
              ["wardDesksTitle", "Ward desks heading"],
              ["wardEmpty", "Ward empty message"],
              ["departmentEmpty", "Department empty message"],
              ["readStory", "Read story button"],
              ["viewAllNews", "All news button"],
              ["viewProject", "View project button"],
            ] as const
          ).map(([key, fieldLabel]) => (
            <div key={key} className="flex flex-col gap-2">
              <Label>{fieldLabel}</Label>
              <Input
                value={relatedWork[key]}
                onChange={(event) =>
                  setRelatedWork((current) => ({
                    ...current,
                    [key]: event.target.value,
                  }))
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <CopyFieldsCard
        title="Ward page labels"
        description="Shared headings and buttons on each community page."
        fields={[
          { key: "back", label: "Back button" },
          { key: "pill", label: "Small heading" },
          { key: "overviewEyebrow", label: "Overview small heading" },
          { key: "facilitiesTitle", label: "Facilities heading" },
          { key: "projectsTitle", label: "Projects heading" },
          { key: "projectsDescription", label: "Projects description", multiline: true },
          { key: "projectsCta", label: "All projects button" },
          { key: "projectCta", label: "Project details button" },
          { key: "newsEyebrow", label: "News small heading" },
          { key: "newsEmptyTitle", label: "News empty heading" },
          { key: "newsEmptyDescription", label: "News empty text", multiline: true },
          { key: "newsCta", label: "News button" },
          { key: "storyCta", label: "Story button" },
          { key: "concernDescription", label: "Concern text", multiline: true },
          { key: "concernCta", label: "Contact button" },
        ]}
        values={wardCopy}
        onChange={(key, value) => setWardCopy((current) => ({ ...current, [key]: value }))}
      />

      <CopyFieldsCard
        title="Search and share text"
        description="Site name and default description used in browser tabs and link previews."
        fields={[
          { key: "siteName", label: "Site name" },
          { key: "siteLegalName", label: "Legal name" },
          { key: "siteDescription", label: "Default description", multiline: true },
        ]}
        values={seo}
        onChange={(key, value) => setSeo((current) => ({ ...current, [key]: value }))}
      />

      <RepeatableList
        title="Social links"
        description="Shown in the header and footer. Add Instagram, X or others as needed."
        items={socialLinks}
        onChange={setSocialLinks}
        createItem={() => ({
          id: "facebook",
          label: "Facebook",
          handle: "",
          href: "",
        })}
        addLabel="Add social link"
        emptyLabel="No social links yet."
        renderItem={(item, _index, update) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label>Platform id</Label>
              <Input
                value={item.id}
                onChange={(event) => update({ id: event.target.value })}
                placeholder="facebook"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Label</Label>
              <Input
                value={item.label}
                onChange={(event) => update({ label: event.target.value })}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Handle</Label>
              <Input
                value={item.handle}
                onChange={(event) => update({ handle: event.target.value })}
                placeholder="Ikorodu North"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>URL</Label>
              <Input
                value={item.href}
                onChange={(event) => update({ href: event.target.value })}
              />
            </div>
          </div>
        )}
      />

      <Card>
        <CardHeader>
          <CardTitle>Facebook URL fallback</CardTitle>
          <CardDescription>
            Kept for older consumers. Prefer the social links list above.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            value={facebookUrl}
            onChange={(event) => setFacebookUrl(event.target.value)}
          />
        </CardContent>
      </Card>
    </PageDocumentShell>
  )
}
