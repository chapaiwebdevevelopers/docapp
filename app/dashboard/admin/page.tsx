import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowUpRight,
  Banknote,
  CalendarCheck2,
  CircleCheck,
  Stethoscope,
  UsersRound,
} from "lucide-react"

import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"
import DashboardSectionCard from "@/components/dashboard/shared/dashboard-section-card"
import { buttonVariants } from "@/components/ui/button"
import { getSession } from "@/lib/api/token"
import { actionMethod } from "@/lib/api/actionmethod"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin Overview | CuraCloud",
  description:
    "Monitor platform revenue, users, appointments, and leading specialties.",
}

interface AdminUser {
  id: string
  role: string
  name?: string
  speciality?: string
}

interface AdminBooking {
  _id?: string
  doctorId?: string
  patientId?: string
  status?: string
  paymentStatus?: string
  platformFee?: number | string | null
  totalAmount?: number | string | null
}

interface AdminMetricProps {
  label: string
  value: string
  detail: string
  icon: React.ComponentType<{ className?: string }>
  tone: "brand" | "success" | "warning" | "violet"
}

const TERMINAL_STATUSES = new Set([
  "completed",
  "cancelled",
  "canceled",
  "failed",
  "refunded",
])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function unwrapArray(value: unknown, keys: string[]) {
  if (Array.isArray(value)) return value
  if (!isRecord(value)) return []

  for (const key of keys) {
    if (Array.isArray(value[key])) return value[key]
  }
  return []
}

function readString(value: unknown) {
  return typeof value === "string" ? value : undefined
}

function normalizeUser(value: unknown): AdminUser | null {
  if (!isRecord(value)) return null
  const id = readString(value._id) ?? readString(value.id)
  if (!id) return null

  return {
    id,
    role: readString(value.role)?.toLowerCase() ?? "unknown",
    name: readString(value.name),
    speciality: readString(value.speciality),
  }
}

function normalizeBooking(value: unknown, doctorId: string): AdminBooking | null {
  if (!isRecord(value)) return null

  return {
    _id: readString(value._id),
    doctorId: readString(value.doctorId) ?? doctorId,
    patientId: readString(value.patientId),
    status: readString(value.status),
    paymentStatus: readString(value.paymentStatus),
    platformFee:
      typeof value.platformFee === "number" || typeof value.platformFee === "string"
        ? value.platformFee
        : null,
    totalAmount:
      typeof value.totalAmount === "number" || typeof value.totalAmount === "string"
        ? value.totalAmount
        : null,
  }
}

function amountOf(value: number | string | null | undefined) {
  const amount = typeof value === "number" ? value : Number(value)
  return Number.isFinite(amount) && amount > 0 ? amount : 0
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value)
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: AdminMetricProps) {
  const tones = {
    brand: "bg-brand-soft text-brand",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    violet: "bg-violet-500/10 text-violet-600 dark:text-violet-300",
  }

  return (
    <article className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-body sm:text-sm">{label}</p>
          <p className="mt-2 truncate font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
            {value}
          </p>
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tones[tone])}>
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-caption sm:text-xs">
        {detail}
      </p>
    </article>
  )
}

export default async function AdminDashboardPage() {
  const session = await getSession()
  if (!session?.user?.id || session.user.role !== "admin") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-danger/20 bg-danger-soft p-4 text-sm text-danger">
          Please sign in with an admin account to view the platform overview.
        </div>
      </div>
    )
  }

  const usersResponse = await actionMethod("GET", "/users")
  const users = unwrapArray(usersResponse, ["data", "users", "result"])
    .map(normalizeUser)
    .filter((user): user is AdminUser => user !== null)
  const doctors = users.filter((user) => user.role === "doctor")
  const doctorIds = [...new Set(doctors.map((doctor) => doctor.id))]

  const bookingResponses = await Promise.all(
    doctorIds.map(async (doctorId) => {
      try {
        const response = await actionMethod(
          "GET",
          `/booking?doctorId=${encodeURIComponent(doctorId)}`
        )
        return {
          doctorId,
          bookings: unwrapArray(response, ["data", "bookings", "result"])
            .map((booking) => normalizeBooking(booking, doctorId))
            .filter((booking): booking is AdminBooking => booking !== null),
        }
      } catch (error) {
        console.error(`Failed to load bookings for doctor ${doctorId}:`, error)
        return { doctorId, bookings: null }
      }
    })
  )

  const failedDoctorLookups = bookingResponses.filter(
    (response) => response.bookings === null
  ).length
  const bookings = bookingResponses.flatMap((response) => response.bookings ?? [])
  const activeBookings = bookings.filter(
    (booking) =>
      !TERMINAL_STATUSES.has(booking.status?.trim().toLowerCase() ?? "")
  )
  const paidBookings = bookings.filter(
    (booking) => booking.paymentStatus?.trim().toLowerCase() === "paid"
  )
  const platformRevenue = paidBookings.reduce(
    (total, booking) => total + amountOf(booking.platformFee),
    0
  )
  const totalRevenue = paidBookings.reduce(
    (total, booking) => total + amountOf(booking.totalAmount),
    0
  )

  const userCounts = {
    patients: users.filter((user) => user.role === "patient").length,
    doctors: doctors.length,
    other: users.filter((user) => user.role !== "patient" && user.role !== "doctor").length,
  }
  const specialtyStats = new Map<
    string,
    { label: string; doctors: number; bookings: number }
  >()
  const specialtyByDoctorId = new Map<string, string>()

  for (const doctor of doctors) {
    const specialty = doctor.speciality?.trim()
    if (!specialty) continue

    const key = specialty.toLocaleLowerCase()
    const stat = specialtyStats.get(key) ?? {
      label: specialty,
      doctors: 0,
      bookings: 0,
    }
    stat.doctors += 1
    specialtyStats.set(key, stat)
    specialtyByDoctorId.set(doctor.id, key)
  }

  for (const booking of bookings) {
    const key = booking.doctorId
      ? specialtyByDoctorId.get(booking.doctorId)
      : undefined
    if (key) {
      const stat = specialtyStats.get(key)
      if (stat) stat.bookings += 1
    }
  }

  const topSpecialties = [...specialtyStats.values()]
    .sort(
      (first, second) =>
        second.bookings - first.bookings ||
        second.doctors - first.doctors ||
        first.label.localeCompare(second.label)
    )
    .slice(0, 5)
  const maxSpecialtyBookings = Math.max(
    1,
    ...topSpecialties.map((specialty) => specialty.bookings)
  )
  const statusCounts = new Map<string, number>()
  for (const booking of bookings) {
    const status = booking.status?.trim().toLowerCase() || "unspecified"
    statusCounts.set(status, (statusCounts.get(status) ?? 0) + 1)
  }
  const currentDate = new Intl.DateTimeFormat("en-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date())

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
      <DashboardPageHeader
        title="Platform overview"
        description="A real-time snapshot of platform revenue, community growth, and appointment activity."
        badge={{ label: "Admin workspace", tone: "info" }}
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-xs font-medium text-body">
            <CalendarCheck2 aria-hidden="true" className="size-4 text-brand" />
            {currentDate}
          </span>
        }
      />

      {failedDoctorLookups > 0 ? (
        <div
          role="status"
          className="rounded-xl border border-warning-border bg-warning-soft px-4 py-3 text-xs text-warning"
        >
          Appointment data could not be loaded for {failedDoctorLookups} doctor
          {failedDoctorLookups === 1 ? "" : "s"}; revenue and activity totals may be incomplete.
        </div>
      ) : null}

      <section
        aria-label="Platform metrics"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
      >
        <MetricCard
          label="Total revenue"
          value={formatCurrency(totalRevenue)}
          detail={`Paid transaction value across ${paidBookings.length} bookings`}
          icon={Banknote}
          tone="brand"
        />
        <MetricCard
          label="Platform revenue"
          value={formatCurrency(platformRevenue)}
          detail={`Paid platform fees across ${paidBookings.length} bookings`}
          icon={Banknote}
          tone="success"
        />
        <MetricCard
          label="Total users"
          value={String(users.length)}
          detail={`${userCounts.patients} patients · ${userCounts.doctors} doctors`}
          icon={UsersRound}
          tone="brand"
        />
        <MetricCard
          label="Active appointments"
          value={String(activeBookings.length)}
          detail="Bookings not completed, cancelled, failed, or refunded"
          icon={CalendarCheck2}
          tone="warning"
        />
        <MetricCard
          label="Specialties"
          value={String(specialtyStats.size)}
          detail="Distinct specialties among doctor profiles"
          icon={Stethoscope}
          tone="violet"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.9fr)]">
        <DashboardSectionCard
          icon={Stethoscope}
          title="Top specialties"
          description="Ranked by appointment volume, with registered doctor counts."
          footer={
            <Link
              href="/dashboard/admin/doctors"
              className={cn(buttonVariants({ variant: "ghost" }), "w-full")}
            >
              View doctor directory
              <ArrowUpRight aria-hidden="true" className="ml-1 size-4" />
            </Link>
          }
        >
          {topSpecialties.length > 0 ? (
            <ol className="space-y-4">
              {topSpecialties.map((specialty, index) => (
                <li key={specialty.label}>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-[10px] font-bold text-brand">
                        {index + 1}
                      </span>
                      <span className="truncate text-sm font-semibold text-heading">
                        {specialty.label}
                      </span>
                    </div>
                    <span className="shrink-0 text-[11px] text-body">
                      {specialty.bookings} appointments
                    </span>
                  </div>
                  <div
                    className="h-2 overflow-hidden rounded-full bg-surface-subtle"
                    role="progressbar"
                    aria-label={`${specialty.label} appointment volume`}
                    aria-valuemin={0}
                    aria-valuemax={maxSpecialtyBookings}
                    aria-valuenow={specialty.bookings}
                  >
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{
                        width: `${specialty.bookings === 0 ? 2 : Math.max(5, (specialty.bookings / maxSpecialtyBookings) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-caption">
                    {specialty.doctors} registered doctor
                    {specialty.doctors === 1 ? "" : "s"}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
              <Stethoscope aria-hidden="true" className="mx-auto size-7 text-caption" />
              <p className="mt-2 text-sm font-semibold text-heading">No specialties available</p>
              <p className="mt-1 text-xs text-body">
                Doctor profiles need a specialty to appear in this ranking.
              </p>
            </div>
          )}
        </DashboardSectionCard>

        <div className="flex flex-col gap-4">
          <DashboardSectionCard
            icon={UsersRound}
            title="User distribution"
            description="Accounts currently registered on the platform."
          >
            <div className="space-y-4">
              {[
                { label: "Patients", count: userCounts.patients, tone: "bg-brand" },
                { label: "Doctors", count: userCounts.doctors, tone: "bg-success" },
                { label: "Other accounts", count: userCounts.other, tone: "bg-warning" },
              ].map(({ label, count, tone }) => (
                <div key={label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-body">{label}</span>
                    <span className="font-semibold text-heading">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-subtle">
                    <div
                      className={cn("h-full rounded-full", tone)}
                      style={{
                        width: `${users.length === 0 ? 0 : (count / users.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </DashboardSectionCard>

          <DashboardSectionCard
            icon={CircleCheck}
            title="Appointment status"
            description={`${bookings.length} total bookings retrieved from doctor schedules.`}
          >
            {statusCounts.size > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {[...statusCounts.entries()]
                  .sort((first, second) => second[1] - first[1])
                  .slice(0, 6)
                  .map(([status, count]) => (
                    <div
                      key={status}
                      className="rounded-xl border border-border bg-surface-subtle/30 px-3 py-2"
                    >
                      <p className="text-[10px] font-medium capitalize text-caption">
                        {status.replace(/_/g, " ")}
                      </p>
                      <p className="mt-0.5 text-lg font-bold text-heading">{count}</p>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-body">
                No appointment records are available.
              </p>
            )}
          </DashboardSectionCard>
        </div>
      </section>
    </main>
  )
}
