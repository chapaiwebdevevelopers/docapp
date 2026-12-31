"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  User,
  X,
} from "lucide-react"

import {
  AUTH_ROUTES,
  DEFAULT_USER_ROLE,
  ROLE_DASHBOARD_ROUTES,
} from "@/const/auth"
import { DASHBOARD_ROLE_LABELS } from "@/static/dashboard"
import { signOut, useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Doctors" },
  { href: "/features", label: "Features" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
]

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/"
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

function getDashboardRoute(role?: string | null) {
  if (role === "patient" || role === "doctor" || role === "admin") {
    return ROLE_DASHBOARD_ROUTES[role]
  }

  return ROLE_DASHBOARD_ROUTES[DEFAULT_USER_ROLE]
}

export default function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const { data: session, isPending } = useSession()
  const [mobileOpenPath, setMobileOpenPath] = React.useState<string | null>(null)
  const [loggingOut, setLoggingOut] = React.useState(false)

  const mobileOpen = mobileOpenPath === pathname
  const dashboardHref = getDashboardRoute(session?.user?.role)
  const userRole = (session?.user?.role || DEFAULT_USER_ROLE) as keyof typeof DASHBOARD_ROLE_LABELS
  const userName = session?.user?.name || "User"
  const roleLabel = DASHBOARD_ROLE_LABELS[userRole] || "Patient"

  const appointmentsHref =
    userRole === "doctor"
      ? "/dashboard/doctor/myappointments"
      : `${dashboardHref}`
  const appointmentsLabel =
    userRole === "doctor" ? "Schedule Queue" : "My Appointments"

  const settingsHref =
    userRole === "doctor"
      ? "/dashboard/doctor/settings"
      : `${dashboardHref}`

  function handleToggleTheme() {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  async function handleLogout() {
    setLoggingOut(true)

    try {
      await signOut()
      setMobileOpenPath(null)
      router.push(AUTH_ROUTES.signIn)
      router.refresh()
    } finally {
      setLoggingOut(false)
    }
  }

  // Public navbar only — hidden on dashboard routes (e.g. /dashboard, /patient/dashboard).
  if (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname.includes("/dashboard")
  ) {
    return null
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 shadow-header backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-brand-gradient text-lg font-bold text-on-primary shadow-avatar">
            +
          </span>
          <span className="font-heading text-xl font-extrabold tracking-tight text-heading">
            Cura<span className="text-brand">Cloud</span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => {
            const active = isActive(pathname, link.href)

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-soft text-brand"
                    : "text-body hover:bg-surface-subtle hover:text-heading"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label="Toggle color theme"
            title="Toggle color theme"
            className="flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-body transition-colors hover:bg-surface-subtle hover:text-heading"
          >
            <Moon className="size-4 dark:hidden" aria-hidden="true" />
            <Sun
              className="hidden size-4 text-warning dark:block"
              aria-hidden="true"
            />
          </button>

          {isPending ? (
            <span
              className="h-9 w-24 animate-pulse rounded-lg bg-surface-subtle"
              aria-hidden="true"
            />
          ) : session?.user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-border bg-surface-subtle/50 py-1 pl-1 pr-3 transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                <div className="flex size-7 items-center justify-center overflow-hidden rounded-full bg-brand-gradient text-xs font-bold text-on-primary shadow-avatar">
                  {session.user.image ? (
                    <img
                      src={session.user.image}
                      alt={userName}
                      className="size-full object-cover"
                    />
                  ) : (
                    userName.charAt(0).toUpperCase()
                  )}
                </div>
                <span className="text-sm font-semibold text-heading">
                  {userName}
                </span>
                <span className="hidden shrink-0 rounded-full border border-brand-border bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand sm:inline-flex">
                  {roleLabel}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium leading-none">{userName}</p>
                        <span className="rounded-full border border-brand-border bg-brand-soft px-1.5 py-0.5 text-[9px] font-semibold text-brand">
                          {roleLabel}
                        </span>
                      </div>
                      <p className="text-xs leading-none text-muted-foreground">
                        {session.user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    render={<Link href={dashboardHref} className="w-full" />}
                  >
                    <LayoutDashboard className="mr-2 size-4" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={<Link href={appointmentsHref} className="w-full" />}
                  >
                    <CalendarDays className="mr-2 size-4" />
                    {appointmentsLabel}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={<Link href={settingsHref} className="w-full" />}
                  >
                    <Settings className="mr-2 size-4" />
                    Profile Settings
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} disabled={loggingOut}>
                  <LogOut className="mr-2 size-4" />
                  {loggingOut ? "Logging out..." : "Logout"}
                </DropdownMenuItem>
              </DropdownMenuContent>

            </DropdownMenu>
          ) : (
            <Link
              href={AUTH_ROUTES.signIn}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-body transition-colors hover:bg-surface-subtle hover:text-heading"
            >
              Sign In
            </Link>
          )}

          <Link
            href="/doctors"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-primary transition-all hover:bg-primary/90 active:translate-y-px"
          >
            Book Appointment
          </Link>
        </div>

        <button
          type="button"
          onClick={() =>
            setMobileOpenPath((current) =>
              current === pathname ? null : pathname
            )
          }
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="flex size-10 items-center justify-center rounded-lg border border-border text-body transition-colors hover:bg-surface-subtle hover:text-heading md:hidden"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-border bg-surface md:hidden">
          <nav
            className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            aria-label="Mobile navigation"
          >
            {navLinks.map((link) => {
              const active = isActive(pathname, link.href)

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-brand-soft text-brand"
                      : "text-body hover:bg-surface-subtle hover:text-heading"
                  )}
                >
                  {link.label}
                </Link>
              )
            })}

            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label="Toggle color theme"
                className="inline-flex items-center gap-2 rounded-lg border border-border px-3.5 py-2.5 text-sm font-medium text-body transition-colors hover:bg-surface-subtle hover:text-heading"
              >
                <Moon className="size-4 dark:hidden" aria-hidden="true" />
                <Sun
                  className="hidden size-4 text-warning dark:block"
                  aria-hidden="true"
                />
                Toggle theme
              </button>

              {isPending ? (
                <span
                  className="h-10 w-full animate-pulse rounded-lg bg-surface-subtle"
                  aria-hidden="true"
                />
              ) : session?.user ? (
                <>
                  <div className="flex items-center gap-3 px-3.5 py-2">
                    <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-gradient text-sm font-bold text-on-primary shadow-avatar">
                      {session.user.image ? (
                        <img
                          src={session.user.image}
                          alt={userName}
                          className="size-full object-cover"
                        />
                      ) : (
                        userName.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="truncate text-sm font-semibold text-heading leading-tight">
                        {userName}
                      </span>
                      <span className="text-xs text-muted-foreground truncate">
                        {session.user.email}
                      </span>
                    </div>
                    <span className="ml-auto shrink-0 rounded-full border border-brand-border bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand">
                      {roleLabel}
                    </span>
                  </div>
                  <Link
                    href={dashboardHref}
                    className="inline-flex items-center gap-2 rounded-lg border border-brand-border bg-brand-soft px-3.5 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand-border/40"
                  >
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </Link>
                  <Link
                    href={appointmentsHref}
                    className="inline-flex items-center gap-2 rounded-lg border border-border px-3.5 py-2.5 text-sm font-medium text-body transition-colors hover:bg-surface-subtle hover:text-heading"
                  >
                    <CalendarDays className="size-4" />
                    {appointmentsLabel}
                  </Link>
                  <Link
                    href={settingsHref}
                    className="inline-flex items-center gap-2 rounded-lg border border-border px-3.5 py-2.5 text-sm font-medium text-body transition-colors hover:bg-surface-subtle hover:text-heading"
                  >
                    <Settings className="size-4" />
                    Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3.5 py-2.5 text-sm font-medium text-body transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger disabled:opacity-50"
                  >
                    <LogOut className="size-4" />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </>
              ) : (
                <Link
                  href={AUTH_ROUTES.signIn}
                  className="rounded-lg border border-border px-3.5 py-2.5 text-center text-sm font-medium text-body transition-colors hover:bg-surface-subtle hover:text-heading"
                >
                  Sign In
                </Link>
              )}

              <Link
                href="/doctors"
                className="rounded-lg bg-primary px-3.5 py-2.5 text-center text-sm font-semibold text-on-primary shadow-primary transition-all hover:bg-primary/90 active:translate-y-px"
              >
                Book Appointment
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
