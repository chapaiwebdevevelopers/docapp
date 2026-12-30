import type { Metadata } from "next"
import Link from "next/link"
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  CalendarClock,
  CalendarDays,
  CircleCheck,
  Clock3,
  MapPin,
  Stethoscope,
  UserRound,
  UsersRound,
  Video,
} from "lucide-react"

import { getDoctorAppointment } from "@/lib/api/actions/doctor/appointment"
import { getDoctorProfile } from "@/lib/api/actions/doctor/profile"
import { getDoctorSchedule } from "@/lib/api/actions/doctor/schedule"
import { getSession } from "@/lib/api/token"
import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"
import DashboardSectionCard from "@/components/dashboard/shared/dashboard-section-card"
import { buttonVariants } from "@/components/ui/button"
import type { DayOfWeek } from "@/type/doctor-schedule"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Doctor Dashboard | CuraCloud",
  description:
    "Review your practice profile, appointments, patients, and consultation earnings.",
}

interface DashboardAppointment {
  _id?: string
  orderId?: string
  doctorId?: string
  patientId?: string
  date?: string
  slot?: string
  endTime?: string
  visitType?: string
  reason?: string
  status?: string
  paymentStatus?: string
  consultationFee?: number | string | null
  totalAmount?: number | string | null
  hospitalName?: string
  hospitalLocation?: string
  chamber?: string
}

interface DashboardStatsCardProps {
  title: string
  value: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  tone?: "brand" | "success" | "warning"
}

const WEEKDAY_KEYS: DayOfWeek[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
]

const TERMINAL_STATUSES = new Set([
  "cancelled",
  "canceled",
  "failed",
  "refunded",
])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function unwrapAppointments(value: unknown): DashboardAppointment[] {
  if (Array.isArray(value)) return value as DashboardAppointment[]
  if (!isRecord(value)) return []
  if (Array.isArray(value.data)) return value.data as DashboardAppointment[]
  if (Array.isArray(value.bookings)) return value.bookings as DashboardAppointment[]
  return []
}

function dateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function appointmentDateKey(value?: string) {
  if (!value) return ""
  const prefix = value.slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(prefix) ? prefix : ""
}

function appointmentTimeMinutes(value?: string) {
  if (!value) return null
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i)
  if (!match) return null

  let hours = Number(match[1])
  const minutes = Number(match[2])
  const meridiem = match[3]?.toUpperCase()
  if (hours > 23 || minutes > 59 || (meridiem && (hours < 1 || hours > 12))) {
    return null
  }
  if (meridiem === "AM" && hours === 12) hours = 0
  if (meridiem === "PM" && hours !== 12) hours += 12
  return hours * 60 + minutes
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(value: string) {
  const parsed = new Date(`${value.slice(0, 10)}T12:00:00`)
  return Number.isFinite(parsed.getTime())
    ? new Intl.DateTimeFormat("en-BD", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(parsed)
    : value
}

function amountOf(value: number | string | null | undefined) {
  const amount = typeof value === "number" ? value : Number(value)
  return Number.isFinite(amount) && amount > 0 ? amount : 0
}

function isTerminal(appointment: DashboardAppointment) {
  return TERMINAL_STATUSES.has(appointment.status?.trim().toLowerCase() ?? "")
}

function isCompleted(appointment: DashboardAppointment) {
  return appointment.status?.trim().toLowerCase() === "completed"
}

function statusClass(status?: string) {
  const normalized = status?.trim().toLowerCase() ?? ""
  if (normalized === "completed") return "bg-success-soft text-success"
  if (normalized === "cancelled" || normalized === "canceled") {
    return "bg-danger-soft text-danger"
  }
  if (normalized === "pending") return "bg-warning-soft text-warning"
  return "bg-brand-soft text-brand"
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "brand",
}: DashboardStatsCardProps) {
  const toneClass = {
    brand: "bg-brand-soft text-brand",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
  }[tone]

  return (
    <article className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-body sm:text-sm">{title}</p>
          <p className="mt-2 truncate font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
            {value}
          </p>
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", toneClass)}>
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-caption sm:text-xs">
        {description}
      </p>
    </article>
  )
}

function getLastSixMonths(now: Date) {
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    return {
      key,
      label: new Intl.DateTimeFormat("en", { month: "short" }).format(date),
    }
  })
}

export default async function DoctorDashboard() {
  const session = await getSession()
  if (!session?.user?.id || session.user.role !== "doctor") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-danger/20 bg-danger-soft p-4 text-sm text-danger">
          Please sign in with a doctor account to view this dashboard.
        </div>
      </div>
    )
  }

  const doctorId = session.user.id
  const [appointmentResult, doctorProfile, scheduleResult] = await Promise.all([
    getDoctorAppointment(doctorId).catch((error: unknown) => error),
    getDoctorProfile(),
    getDoctorSchedule(),
  ])
  const appointmentsFailed = appointmentResult instanceof Error
  const appointments = appointmentsFailed
    ? []
    : unwrapAppointments(appointmentResult)
  const now = new Date()
  const todayKey = dateKey(now)
  const currentMonthKey = todayKey.slice(0, 7)
  const todayMinutes = now.getHours() * 60 + now.getMinutes()
  const todayAppointments = appointments
    .filter(
      (appointment) =>
        appointmentDateKey(appointment.date) === todayKey && !isTerminal(appointment)
    )
    .sort((first, second) =>
      (first.slot ?? "").localeCompare(second.slot ?? "")
    )
  const remainingToday = todayAppointments.filter((appointment) => {
    if (isCompleted(appointment)) return false
    const endTime = appointmentTimeMinutes(appointment.endTime)
    return endTime === null || endTime >= todayMinutes
  })
  const paidAppointments = appointments.filter(
    (appointment) =>
      appointment.paymentStatus?.trim().toLowerCase() === "paid"
  )
  const totalEarnings = paidAppointments.reduce(
    (total, appointment) =>
      total + amountOf(appointment.consultationFee),
    0
  )
  const monthAppointments = appointments.filter(
    (appointment) =>
      appointmentDateKey(appointment.date).slice(0, 7) === currentMonthKey
  )
  const monthPaidAppointments = paidAppointments.filter(
    (appointment) =>
      appointmentDateKey(appointment.date).slice(0, 7) === currentMonthKey
  )
  const monthEarnings = monthPaidAppointments.reduce(
    (total, appointment) =>
      total + amountOf(appointment.consultationFee),
    0
  )
  const totalPatients = new Set(
    appointments.map((appointment) => appointment.patientId).filter(Boolean)
  ).size
  const monthPatients = new Set(
    monthAppointments.map((appointment) => appointment.patientId).filter(Boolean)
  ).size
  const monthlySeries = getLastSixMonths(now).map((month) => ({
    ...month,
    count: appointments.filter(
      (appointment) =>
        appointmentDateKey(appointment.date).slice(0, 7) === month.key
    ).length,
  }))
  const maxMonthlyCount = Math.max(1, ...monthlySeries.map((month) => month.count))
  const weekday = WEEKDAY_KEYS[now.getDay()]
  const todayAvailability = scheduleResult?.weeklyAvailability?.find(
    (availability) => availability.day === weekday
  )
  const todayIsBlocked = scheduleResult?.blockedDates?.some(
    (blocked) => blocked.from <= todayKey && blocked.to >= todayKey
  )
  const profileName =
    doctorProfile?.name?.trim() || session.user.name?.trim() || "Doctor"
  const displayName = /^dr\.?\s/i.test(profileName)
    ? profileName
    : `Dr. ${profileName}`
  const profileFields = [
    doctorProfile?.name,
    doctorProfile?.phone,
    doctorProfile?.degrees,
    doctorProfile?.speciality,
    doctorProfile?.bmdcRegistration,
    doctorProfile?.address,
    doctorProfile?.intro,
  ]
  const completedProfileFields = profileFields.filter(
    (field) => typeof field === "string" && field.trim().length > 0
  ).length
  const profileCompletion = Math.round(
    (completedProfileFields / profileFields.length) * 100
  )
  const currentMonthLabel = new Intl.DateTimeFormat("en-BD", {
    month: "long",
    year: "numeric",
  }).format(now)

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
      <DashboardPageHeader
        title={`Welcome back, ${displayName}`}
        description="Your practice overview, patient activity, and schedule at a glance."
        badge={
          doctorProfile?.verificationStatus === "verified"
            ? { label: "Verified profile", tone: "success" }
            : undefined
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/doctor/appointments"
              className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
            >
              <CalendarDays aria-hidden="true" className="size-4" />
              Appointments
            </Link>
            <Link
              href="/dashboard/doctor/myschedule"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}
            >
              Manage schedule
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        }
      />

      {appointmentsFailed ? (
        <div role="alert" className="rounded-xl border border-danger/20 bg-danger-soft p-4 text-sm text-danger">
          Appointment data could not be loaded. Summary counts and earnings may be incomplete.
        </div>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Practice summary">
        <StatCard
          title="Paid consultation earnings"
          value={formatCurrency(totalEarnings)}
          description="Lifetime consultation fees from paid appointments"
          icon={Banknote}
          tone="success"
        />
        <StatCard
          title="Unique patients"
          value={String(totalPatients)}
          description="Patients found in your appointment history"
          icon={UsersRound}
        />
        <StatCard
          title="Today's schedule"
          value={String(todayAppointments.length)}
          description={`${formatDate(todayKey)} · booked appointments`}
          icon={CalendarDays}
        />
        <StatCard
          title="Remaining today"
          value={String(remainingToday.length)}
          description="Appointments not completed, cancelled, or ended"
          icon={Clock3}
          tone="warning"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.9fr)]">
        <DashboardSectionCard
          icon={CalendarClock}
          title="Today's schedule"
          description="Your booked appointments and today's availability."
          footer={
            <Link
              href="/dashboard/doctor/appointments"
              className={cn(buttonVariants({ variant: "ghost" }), "w-full")}
            >
              View appointment management
              <ArrowUpRight aria-hidden="true" className="ml-1 size-4" />
            </Link>
          }
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2.5 text-xs">
            <Clock3 aria-hidden="true" className="size-4 text-brand" />
            <span className="font-semibold text-heading">Availability:</span>
            {todayIsBlocked ? (
              <span className="text-danger">Blocked for today</span>
            ) : todayAvailability?.active && todayAvailability.ranges.length > 0 ? (
              <span className="text-body">
                {todayAvailability.ranges
                  .map((range) => `${range.start}–${range.end}`)
                  .join(" · ")}
              </span>
            ) : scheduleResult ? (
              <span className="text-body">No hours set for today</span>
            ) : (
              <span className="text-caption">Schedule data unavailable</span>
            )}
          </div>

          {todayAppointments.length > 0 ? (
            <ol className="divide-y divide-border">
              {todayAppointments.map((appointment, index) => (
                <li
                  key={appointment._id ?? `${appointment.patientId}-${appointment.slot}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      {appointment.visitType?.toLowerCase().includes("video") ? (
                        <Video aria-hidden="true" className="size-4" />
                      ) : (
                        <UserRound aria-hidden="true" className="size-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-heading">
                        {appointment.slot || "Time not set"}
                        {appointment.endTime ? `–${appointment.endTime}` : ""}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-body">
                        Patient {appointment.patientId?.slice(-8) || "—"}
                        {appointment.visitType
                          ? ` · ${appointment.visitType.replace(/_/g, " ")}`
                          : ""}
                      </p>
                      {appointment.reason ? (
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-caption">
                          {appointment.reason}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize", statusClass(appointment.status))}>
                    {appointment.status || "Scheduled"}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
              <CalendarDays aria-hidden="true" className="mx-auto size-7 text-caption" />
              <p className="mt-2 text-sm font-semibold text-heading">No appointments today</p>
              <p className="mt-1 text-xs text-body">Your schedule for today is clear.</p>
            </div>
          )}
        </DashboardSectionCard>

        <div className="flex flex-col gap-4">
          <DashboardSectionCard
            icon={Activity}
            title="Monthly overview"
            description={currentMonthLabel}
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-surface-subtle/30 p-3">
                <p className="text-[11px] text-body">Consultation earnings</p>
                <p className="mt-1 text-lg font-bold text-heading">{formatCurrency(monthEarnings)}</p>
                <p className="mt-0.5 text-[10px] text-caption">Paid fees this month</p>
              </div>
              <div className="rounded-xl border border-border bg-surface-subtle/30 p-3">
                <p className="text-[11px] text-body">Appointments</p>
                <p className="mt-1 text-lg font-bold text-heading">{monthAppointments.length}</p>
                <p className="mt-0.5 text-[10px] text-caption">{monthPatients} unique patients</p>
              </div>
            </div>
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-heading">Last 6 months</span>
                <span className="text-caption">Appointments</span>
              </div>
              <div className="grid grid-cols-6 items-end gap-2">
                {monthlySeries.map((month) => (
                  <div key={month.key} className="flex min-w-0 flex-col items-center gap-1.5">
                    <span className="text-[10px] font-semibold text-body">{month.count}</span>
                    <div className="flex h-20 w-full items-end overflow-hidden rounded-md bg-surface-subtle">
                      <div
                        className="w-full rounded-md bg-brand transition-[height]"
                        style={{
                          height: `${month.count === 0 ? 3 : Math.max(10, (month.count / maxMonthlyCount) * 100)}%`,
                        }}
                        aria-label={`${month.label}: ${month.count} appointments`}
                      />
                    </div>
                    <span className="text-[10px] text-caption">{month.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </DashboardSectionCard>

          <DashboardSectionCard
            icon={Stethoscope}
            title="Doctor profile"
            description="Your public professional information"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Stethoscope aria-hidden="true" className="size-6" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-heading text-base font-bold text-heading">{displayName}</p>
                <p className="mt-0.5 text-xs text-body">
                  {[doctorProfile?.degrees, doctorProfile?.speciality]
                    .filter((value): value is string => Boolean(value?.trim()))
                    .join(" · ") || "Add your degree and speciality"}
                </p>
                {doctorProfile?.bmdcRegistration ? (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-caption">
                    <BadgeCheck aria-hidden="true" className="size-3.5 text-brand" />
                    BMDC: {doctorProfile.bmdcRegistration}
                  </p>
                ) : null}
              </div>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-medium text-body">Profile completeness</span>
                <span className="font-semibold text-heading">{profileCompletion}%</span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-surface-subtle"
                role="progressbar"
                aria-label="Profile completeness"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={profileCompletion}
              >
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${profileCompletion}%` }}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-body">
              {doctorProfile?.phone ? (
                <span className="inline-flex items-center gap-1.5">
                  <UserRound aria-hidden="true" className="size-3.5 text-caption" />
                  {doctorProfile.phone}
                </span>
              ) : null}
              {doctorProfile?.address ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin aria-hidden="true" className="size-3.5 text-caption" />
                  {doctorProfile.address}
                </span>
              ) : null}
            </div>
            <Link
              href="/dashboard/doctor/profile"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
            >
              Update profile
              <ArrowUpRight aria-hidden="true" className="ml-1 size-4" />
            </Link>
          </DashboardSectionCard>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/dashboard/doctor/appointments"
          className="group flex items-center justify-between rounded-2xl border border-border bg-surface p-4 shadow-card transition-colors hover:border-brand-border hover:bg-brand-soft/20"
        >
          <span className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <CalendarDays aria-hidden="true" className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-heading">Manage appointments</span>
              <span className="mt-0.5 block text-xs text-body">Review and update patient visits</span>
            </span>
          </span>
          <ArrowUpRight aria-hidden="true" className="size-4 text-caption transition-colors group-hover:text-brand" />
        </Link>
        <Link
          href="/dashboard/doctor/myschedule"
          className="group flex items-center justify-between rounded-2xl border border-border bg-surface p-4 shadow-card transition-colors hover:border-brand-border hover:bg-brand-soft/20"
        >
          <span className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-success-soft text-success">
              <CircleCheck aria-hidden="true" className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-heading">Manage availability</span>
              <span className="mt-0.5 block text-xs text-body">Set clinic hours and booking slots</span>
            </span>
          </span>
          <ArrowUpRight aria-hidden="true" className="size-4 text-caption transition-colors group-hover:text-brand" />
        </Link>
      </div>
    </main>
  )
}
