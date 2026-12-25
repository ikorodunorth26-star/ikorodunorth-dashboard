"use client"

import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { publicPageUrl } from "@/lib/cms"

const pageSections = [
  {
    href: "/dashboard/pages/home",
    publicPath: "/",
    eyebrow: "Landing",
    title: "Home",
    description: "Welcome slide, homepage sections, team cards, ward cards and map places.",
    tone: "from-[#173d32] to-[#2a5a48]",
  },
  {
    href: "/dashboard/pages/about",
    publicPath: "/about",
    eyebrow: "Story",
    title: "About",
    description:
      "Council story, impact figures, history chapters, community button and related links.",
    tone: "from-[#1f3b4d] to-[#3d6a7a]",
  },
  {
    href: "/dashboard/pages/contact",
    publicPath: "/contact",
    eyebrow: "Reach us",
    title: "Contact",
    description: "Phones, emails and enquiry topics for the Get in touch page.",
    tone: "from-[#3d4a2e] to-[#6b7a4e]",
  },
  {
    href: "/dashboard/pages/suggest-project",
    publicPath: "/projects/suggest",
    eyebrow: "Ideas",
    title: "Suggest a project",
    description: "Steps, wards, categories, tips and help desk for community suggestions.",
    tone: "from-[#4a3728] to-[#7a5a3e]",
  },
  {
    href: "/dashboard/pages/departments",
    publicPath: "/government/departments",
    eyebrow: "Services",
    title: "Departments page",
    description: "Page introduction, filters and contact steps for the departments directory.",
    tone: "from-[#2e3d4a] to-[#4e6a7a]",
  },
  {
    href: "/dashboard/pages/landmarks",
    publicPath: "/landmarks",
    eyebrow: "Places",
    title: "Landmarks",
    description:
      "Heritage places and culture notes that appear on the landmarks page.",
    tone: "from-[#3d2e4a] to-[#6a4e7a]",
  },
  {
    href: "/dashboard/pages/wards",
    publicPath: "/about#communities",
    eyebrow: "Communities",
    title: "Wards",
    description:
      "The five ward pages: overview, facilities, local projects and concern buttons.",
    tone: "from-[#2e4a3d] to-[#4e7a6a]",
  },
  {
    href: "/dashboard/pages/gallery",
    publicPath: "/gallery",
    eyebrow: "Photographs",
    title: "Gallery",
    description: "Small heading, page title and short introduction for the gallery.",
    tone: "from-[#24362f] to-[#4d6a5c]",
  },
  {
    href: "/dashboard/revenue",
    publicPath: "/revenue",
    eyebrow: "Payments",
    title: "Revenue",
    description: "Welcome copy, payment actions, steps and questions for the revenue page.",
    tone: "from-[#173d32] to-[#3d6a48]",
  },
  {
    href: "/dashboard/pages/legal",
    publicPath: "/privacy-policy",
    eyebrow: "Policies",
    title: "Legal pages",
    description: "Privacy policy, accessibility statement and terms of use.",
    tone: "from-[#2a2438] to-[#534868]",
  },
  {
    href: "/dashboard/pages/executive",
    publicPath: "/government/executive-council",
    eyebrow: "Leadership",
    title: "Executive introduction",
    description: "Page introduction, chairman office brief, directory headings and related links.",
    tone: "from-[#1f3b4d] to-[#3d5a6a]",
  },
  {
    href: "/dashboard/pages/legislative",
    publicPath: "/government/legislative-house",
    eyebrow: "House",
    title: "Legislative introduction",
    description: "Page introduction, chamber overview, directory headings and related links.",
    tone: "from-[#2e3d4a] to-[#4e6270]",
  },
  {
    href: "/dashboard/pages/management",
    publicPath: "/government/management-team",
    eyebrow: "Administration",
    title: "Management introduction",
    description: "Page introduction, administration overview, directory headings and related links.",
    tone: "from-[#2e3a2e] to-[#4e6a4e]",
  },
  {
    href: "/dashboard/pages/nulge",
    publicPath: "/government/nulge-exco",
    eyebrow: "Workforce",
    title: "NULGE Exco",
    description: "Page introduction, union overview, directory headings and related links.",
    tone: "from-[#24352e] to-[#4a6a58]",
  },
  {
    href: "/dashboard/pages/news",
    publicPath: "/news",
    eyebrow: "Public record",
    title: "News introduction",
    description: "Small heading, page title and short introduction for the news listing.",
    tone: "from-[#2a3340] to-[#4d6170]",
  },
  {
    href: "/dashboard/pages/projects",
    publicPath: "/projects",
    eyebrow: "Delivery",
    title: "Projects introduction",
    description: "Small heading, page title and short introduction for the projects listing.",
    tone: "from-[#3a2e24] to-[#6a5340]",
  },
] as const

const chromeSections = [
  {
    href: "/dashboard/pages/navigation",
    eyebrow: "Site header",
    title: "Header",
    description: "Primary navigation and Government dropdown links.",
    tone: "from-[#1a2e28] to-[#355a4c]",
  },
  {
    href: "/dashboard/pages/footer",
    eyebrow: "Site footer",
    title: "Footer",
    description: "Headline, button, explore links, contact block and legal links.",
    tone: "from-[#1a2428] to-[#35485a]",
  },
  {
    href: "/dashboard/pages/site-config",
    eyebrow: "Shared",
    title: "Site settings",
    description: "Shared phones, emails, address and social links.",
    tone: "from-[#28201a] to-[#5a4535]",
  },
] as const

const collectionSections = [
  {
    href: "/dashboard/pages/departments/items",
    publicPath: "/government/departments",
    eyebrow: "Directory",
    title: "Department items",
    description: "All department and unit profiles with public slug pages, heads and homepage featured flags.",
    tone: "from-[#173d32] to-[#3d6a58]",
  },
] as const

function SectionGrid({
  title,
  items,
}: {
  title: string
  items: ReadonlyArray<{
    href: string
    publicPath?: string
    eyebrow: string
    title: string
    description: string
    tone: string
  }>
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((section) => (
          <article
            key={section.href}
            className="flex flex-col overflow-hidden rounded-2xl border bg-card"
          >
            <div
              className={`flex aspect-[5/3] flex-col justify-end bg-gradient-to-br p-5 text-background ${section.tone}`}
            >
              <p className="text-xs tracking-[0.16em] uppercase opacity-80">
                {section.eyebrow}
              </p>
              <h3 className="text-2xl font-semibold tracking-tight">
                {section.title}
              </h3>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-5">
              <p className="text-sm leading-6 text-muted-foreground">
                {section.description}
              </p>
              <Badge variant="outline">Editable</Badge>
              <div className="mt-auto flex flex-wrap gap-2">
                <Button asChild>
                  <Link href={section.href}>Open editor</Link>
                </Button>
                {section.publicPath ? (
                  <Button variant="outline" asChild>
                    <a
                      href={publicPageUrl(section.publicPath)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Public page
                    </a>
                  </Button>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function PagesHubView() {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium tracking-[0.14em] text-muted-foreground uppercase">
          Website content
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Pages</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Edit public pages, header, footer and directory collections without
          touching the website codebase.
        </p>
      </div>

      <SectionGrid title="Pages" items={pageSections} />
      <SectionGrid title="Header, footer & settings" items={chromeSections} />
      <SectionGrid title="Collections" items={collectionSections} />
    </div>
  )
}
