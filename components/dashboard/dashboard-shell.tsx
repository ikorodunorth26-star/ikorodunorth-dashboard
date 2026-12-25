"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Briefcase01Icon,
  Building03Icon,
  DashboardSquare01Icon,
  File01Icon,
  Home01Icon,
  Image01Icon,
  Invoice01Icon,
  LandmarkIcon,
  Layout01Icon,
  Legal01Icon,
  Logout01Icon,
  MapsLocation01Icon,
  News01Icon,
  Settings01Icon,
  UserAdd01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { TooltipProvider } from "@/components/ui/tooltip"
import {
  clearReturnPath,
  clearSession,
  logout,
  readSession,
  saveReturnPath,
  staffRoleLabel,
  type AuthSession,
} from "@/lib"

type NavItem = {
  href: string
  label: string
  icon: typeof DashboardSquare01Icon
  exact?: boolean
  roles?: readonly string[]
}

const navigationGroups: Array<{ label: string; items: NavItem[] }> = [
  {
    label: "Council",
    items: [
      { href: "/dashboard", label: "Overview", icon: DashboardSquare01Icon, exact: true },
      { href: "/dashboard/news", label: "News", icon: News01Icon },
      { href: "/dashboard/projects", label: "Projects", icon: Briefcase01Icon },
      { href: "/dashboard/people", label: "People", icon: UserGroupIcon },
      {
        href: "/dashboard/pages/departments/items",
        label: "Departments",
        icon: Building03Icon,
      },
    ],
  },
  {
    label: "Website pages",
    items: [
      { href: "/dashboard/pages", label: "All pages", icon: File01Icon, exact: true },
      { href: "/dashboard/pages/home", label: "Home", icon: Home01Icon },
      { href: "/dashboard/pages/about", label: "About", icon: File01Icon },
      { href: "/dashboard/pages/contact", label: "Contact", icon: File01Icon },
      { href: "/dashboard/pages/wards", label: "Wards", icon: MapsLocation01Icon },
      { href: "/dashboard/pages/landmarks", label: "Landmarks", icon: LandmarkIcon },
      { href: "/dashboard/pages/gallery", label: "Gallery", icon: Image01Icon },
      { href: "/dashboard/revenue", label: "Revenue", icon: Invoice01Icon },
      { href: "/dashboard/pages/suggest-project", label: "Suggest a project", icon: File01Icon },
      { href: "/dashboard/pages/departments", label: "Departments page", icon: Building03Icon },
      { href: "/dashboard/pages/executive", label: "Executive page", icon: UserGroupIcon },
      { href: "/dashboard/pages/legislative", label: "Legislative page", icon: UserGroupIcon },
      { href: "/dashboard/pages/management", label: "Management page", icon: UserGroupIcon },
      { href: "/dashboard/pages/nulge", label: "NULGE page", icon: UserGroupIcon },
      { href: "/dashboard/pages/news", label: "News page", icon: News01Icon },
      { href: "/dashboard/pages/projects", label: "Projects page", icon: Briefcase01Icon },
      { href: "/dashboard/pages/legal", label: "Legal pages", icon: Legal01Icon },
    ],
  },
  {
    label: "Site settings",
    items: [
      { href: "/dashboard/pages/navigation", label: "Header", icon: Layout01Icon },
      { href: "/dashboard/pages/footer", label: "Footer", icon: Layout01Icon },
      {
        href: "/dashboard/pages/site-config",
        label: "Site settings",
        icon: Settings01Icon,
      },
      { href: "/dashboard/media", label: "Media", icon: Image01Icon },
      {
        href: "/dashboard/users",
        label: "Users",
        icon: UserAdd01Icon,
        roles: ["SUPERADMIN"],
      },
    ],
  },
]

const allNavigation = navigationGroups.flatMap((group) => group.items)

const extraBreadcrumbs: NavItem[] = [
  {
    href: "/dashboard/pages/executive",
    label: "Executive introduction",
    icon: File01Icon,
  },
  {
    href: "/dashboard/pages/legislative",
    label: "Legislative introduction",
    icon: File01Icon,
  },
  {
    href: "/dashboard/pages/management",
    label: "Management introduction",
    icon: File01Icon,
  },
  {
    href: "/dashboard/pages/contact",
    label: "Contact",
    icon: File01Icon,
  },
  {
    href: "/dashboard/pages/suggest-project",
    label: "Suggest a project",
    icon: File01Icon,
  },
  {
    href: "/dashboard/pages/departments",
    label: "Departments page",
    icon: Building03Icon,
  },
  {
    href: "/dashboard/pages/wards/new",
    label: "New ward",
    icon: MapsLocation01Icon,
  },
  {
    href: "/dashboard/pages/landmarks/new",
    label: "New landmark",
    icon: LandmarkIcon,
  },
]

function isActive(pathname: string, item: NavItem) {
  if (item.exact || item.href === "/dashboard") return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

function initials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [session, setSession] = useState<AuthSession | null>(null)
  const visibleGroups = navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (!item.roles) return true
        if (!session) return false
        return item.roles.includes(session.user.role)
      }),
    }))
    .filter((group) => group.items.length > 0)
  const current =
    [...allNavigation, ...extraBreadcrumbs].find((item) =>
      isActive(pathname, item)
    ) ?? allNavigation[0]

  useEffect(() => {
    const currentSession = readSession()
    if (!currentSession) {
      saveReturnPath(`${pathname}${window.location.search}`)
      router.replace("/auth/signin")
      return
    }
    setSession(currentSession)
  }, [pathname, router])

  async function signOut() {
    const refreshToken = session?.refreshToken
    clearSession()
    clearReturnPath()
    if (refreshToken) {
      try {
        await logout(refreshToken)
      } catch {
        // Local session is already cleared.
      }
    }
    router.replace("/auth/signin")
  }

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon" variant="inset">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" asChild tooltip="Ikorodu North LCDA">
                  <Link href="/dashboard">
                    <Image
                      src="/images/ikorodu-north-lcda-logo.webp"
                      alt=""
                      width={32}
                      height={32}
                      className="size-8 rounded-full object-cover"
                    />
                    <span className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">Ikorodu</span>
                      <span className="truncate text-xs">North LCDA</span>
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            {visibleGroups.map((group) => (
              <SidebarGroup key={group.label}>
                <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive(pathname, item)}
                          tooltip={item.label}
                        >
                          <Link href={item.href}>
                            <HugeiconsIcon icon={item.icon} strokeWidth={2} />
                            <span>{item.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Sign out" onClick={() => void signOut()}>
                  <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
                  <span>Sign out</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset className="min-w-0 overflow-x-hidden">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:h-16 sm:px-4">
            <SidebarTrigger className="-ml-1" />
            <div className="flex h-4 items-center">
              <Separator orientation="vertical" />
            </div>
            <Breadcrumb className="min-w-0">
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:inline-flex">
                  <BreadcrumbLink asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:inline-flex" />
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="truncate">
                    {current.label}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
              {session ? (
                <>
                  <div className="hidden min-w-0 text-right sm:block">
                    <p className="truncate text-sm font-medium leading-tight">
                      {session.user.firstName} {session.user.lastName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {staffRoleLabel(session.user.role)}
                    </p>
                  </div>
                  <Avatar>
                    <AvatarFallback>
                      {initials(session.user.firstName, session.user.lastName)}
                    </AvatarFallback>
                  </Avatar>
                </>
              ) : (
                <>
                  <div className="hidden flex-col items-end gap-1 sm:flex">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                  <Skeleton className="size-8 rounded-full" />
                </>
              )}
            </div>
          </header>
          <div className="flex min-w-0 flex-1 flex-col px-3 py-4 sm:px-5 sm:py-6 md:px-8 md:py-8">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
