import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  Code2,
  Database,
  HeartPulse,
  Network,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UsersRound,
  Video,
} from "lucide-react"

import { SiteFooter } from "@/components/homepage/home-page-sections"
import { MotionReveal } from "@/components/homepage/motion-reveal"

export const metadata: Metadata = {
  title: "Platform Features | CuraCloud",
  description:
    "Explore CuraCloud features for finding doctors, booking appointments, managing a practice, and overseeing the platform.",
}

const bookingSteps = [
  {
    title: "Find a doctor",
    description:
      "Browse profiles by specialty or search by a doctor's name or location.",
    icon: Search,
  },
  {
    title: "Choose a visit",
    description:
      "On the doctor's page, review available dates and times, then choose from the visit options enabled by that doctor.",
    icon: CalendarCheck,
  },
  {
    title: "Review and continue",
    description:
      "Sign in as a patient, provide the requested visit details, create a pending booking, and continue to the payment screen.",
    icon: CheckCircle2,
  },
]

const patientFeatures = [
  "Search doctor profiles by specialty, name, or location.",
  "Review available profile details, experience, qualifications, and practice locations.",
  "Select an available appointment time and eligible visit type.",
  "Pay through Stripe Checkout using card, Apple Pay, or Google Pay when the backend checkout connection is active.",
  "View appointment history, payment status, and invoice details in the patient dashboard.",
  "Chat with the CuraCloud AI assistant from any page after signing in.",
]

const doctorFeatures = [
  "Maintain profile information, specialties, qualifications, experience, and profile visibility.",
  "Manage weekly availability, appointment slots, and blocked dates.",
  "Configure visit settings such as consultation mode, appointment duration, and hospital locations.",
  "Review appointments and patient activity from the doctor dashboard.",
]

const adminFeatures = [
  "Review platform activity, user totals, active appointments, and payment summaries.",
  "Browse doctor accounts and manage verification status.",
  "Review payment records through the admin payment portal.",
]

const technologies = [
  {
    name: "Next.js 16 App Router",
    detail: "Page routing, server rendering, and application structure.",
    icon: Code2,
  },
  {
    name: "React 19 + TypeScript 5",
    detail: "Reusable interface components with typed application data.",
    icon: ClipboardList,
  },
  {
    name: "Tailwind CSS 4",
    detail: "Responsive styling and the CuraCloud design system.",
    icon: Settings2,
  },
  {
    name: "Better Auth + MongoDB",
    detail: "Authentication integrated with the MongoDB adapter.",
    icon: Database,
  },
  {
    name: "Framer Motion",
    detail: "Motion effects for selected interactive and page elements.",
    icon: Sparkles,
  },
  {
    name: "Backend API service",
    detail:
      "Application data uses a configurable service URL through NEXT_PUBLIC_SERVER_URL.",
    icon: Network,
  },
  {
    name: "Stripe Checkout",
    detail:
      "The planned payment provider for card, Apple Pay, and Google Pay checkout.",
    icon: CircleDollarSign,
  },
]

function FeatureList({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-3">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-2.5 text-sm leading-6 text-body"
        >
          <CheckCircle2
            className="mt-1 size-4 shrink-0 text-brand"
            aria-hidden="true"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

export default function FeaturesPage() {
  return (
    <>
      <main className="min-h-screen bg-page text-heading">
        <section className="relative isolate overflow-hidden border-b border-border bg-gradient-to-br from-emerald-50 via-white to-sky-50 py-20 sm:py-24 lg:py-28 dark:from-page dark:via-surface dark:to-surface-subtle">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-teal-100/60 blur-3xl dark:bg-brand/10"
          />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 md:grid-cols-[1.05fr_0.95fr] lg:px-8">
            <div>
              <MotionReveal>
                <p className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-white/80 px-3 py-1.5 text-xs font-semibold text-brand dark:bg-surface">
                  <Stethoscope className="size-4" aria-hidden="true" />
                  CuraCloud platform
                </p>
              </MotionReveal>
              <MotionReveal delay={0.1}>
                <h1 className="mt-6 max-w-2xl font-heading text-4xl leading-tight font-bold tracking-tight text-heading sm:text-5xl lg:text-6xl">
                  The tools to make care easier to navigate.
                </h1>
              </MotionReveal>
              <MotionReveal delay={0.2}>
                <p className="mt-6 max-w-xl text-base leading-7 text-body sm:text-lg">
                  CuraCloud connects doctor discovery, appointment workflows,
                  and role-based dashboards in one platform for patients,
                  doctors, and administrators.
                </p>
              </MotionReveal>
              <MotionReveal delay={0.3}>
                <Link
                  href="/doctors"
                  className="mt-9 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-on-primary transition hover:bg-brand-end"
                >
                  Explore doctors
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </MotionReveal>
            </div>

            <MotionReveal className="w-full" delay={0.2}>
              <div className="rounded-2xl border border-white/80 bg-white/90 p-6 shadow-xl shadow-teal-950/5 backdrop-blur sm:p-8 dark:border-border dark:bg-surface/90">
                <div className="flex items-center gap-3 border-b border-border pb-5">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-brand dark:bg-brand-soft">
                    <HeartPulse className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-heading">
                      A connected care journey
                    </p>
                    <p className="mt-0.5 text-xs text-caption">
                      Discover, book, and stay organized
                    </p>
                  </div>
                </div>
                <div className="mt-5 space-y-4">
                  {bookingSteps.map(
                    ({ title, description, icon: Icon }, index) => (
                      <div key={title} className="flex items-start gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-brand-border bg-emerald-50 text-brand dark:bg-brand-soft">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-heading">
                            {title}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-body">
                            {description}
                          </p>
                        </div>
                        <span className="text-xs font-semibold tracking-wide text-caption">
                          0{index + 1}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </MotionReveal>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-24 dark:bg-page">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <header className="mb-10 max-w-3xl sm:mb-12">
              <MotionReveal>
                <p className="text-sm font-semibold text-brand">
                  Patient booking
                </p>
              </MotionReveal>
              <MotionReveal delay={0.1}>
                <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-heading sm:text-4xl">
                  How a patient books an appointment
                </h2>
              </MotionReveal>
              <MotionReveal delay={0.2}>
                <p className="mt-4 text-sm leading-6 text-body sm:text-base">
                  The available visit types and time slots depend on each
                  doctor&apos;s profile and schedule settings.
                </p>
              </MotionReveal>
            </header>

            <div className="grid gap-5 md:grid-cols-3">
              {bookingSteps.map(({ title, description, icon: Icon }, index) => (
                <MotionReveal key={title} delay={index * 0.12}>
                  <article className="h-full rounded-xl border border-border bg-surface p-6 transition hover:border-brand-border hover:shadow-md dark:bg-surface-subtle/50">
                    <div className="flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-brand dark:bg-brand-soft">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="font-heading text-sm font-semibold tracking-wide text-caption">
                        STEP 0{index + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 font-heading text-lg font-semibold text-heading">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-body">
                      {description}
                    </p>
                  </article>
                </MotionReveal>
              ))}
            </div>
            <p className="mt-6 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-xs leading-5 text-body sm:text-sm">
              Booking records are created as pending before payment. The Stripe
              checkout backend is not connected yet, so end-to-end payment
              processing is still in development.
            </p>
          </div>
        </section>

        <section className="border-y border-border bg-emerald-50/40 py-20 sm:py-24 dark:bg-surface">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <header className="mb-10 max-w-3xl sm:mb-12">
              <MotionReveal>
                <p className="text-sm font-semibold text-brand">
                  Role-based workspace
                </p>
              </MotionReveal>
              <MotionReveal delay={0.1}>
                <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-heading sm:text-4xl">
                  Tools for each part of the care process.
                </h2>
              </MotionReveal>
            </header>

            <div className="grid gap-5 lg:grid-cols-3">
              <MotionReveal>
                <article className="h-full rounded-2xl border border-border bg-white p-6 sm:p-7 dark:bg-page">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-brand dark:bg-brand-soft">
                    <UsersRound className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-heading text-xl font-semibold text-heading">
                    Patient tools
                  </h3>
                  <FeatureList items={patientFeatures} />
                </article>
              </MotionReveal>

              <MotionReveal delay={0.12}>
                <article className="h-full rounded-2xl border border-border bg-white p-6 sm:p-7 dark:bg-page">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-brand dark:bg-brand-soft">
                    <Stethoscope className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-heading text-xl font-semibold text-heading">
                    Doctor workspace
                  </h3>
                  <FeatureList items={doctorFeatures} />
                </article>
              </MotionReveal>

              <MotionReveal delay={0.24}>
                <article className="h-full rounded-2xl border border-border bg-white p-6 sm:p-7 dark:bg-page">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-brand dark:bg-brand-soft">
                    <ShieldCheck className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-heading text-xl font-semibold text-heading">
                    Admin oversight
                  </h3>
                  <FeatureList items={adminFeatures} />
                  <Link
                    href="/dashboard/admin"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-brand-end"
                  >
                    Admin dashboard
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </article>
              </MotionReveal>
            </div>
            <p className="mt-6 text-xs leading-5 text-caption sm:text-sm">
              The admin patient directory and all-appointments pages are still
              placeholders; current admin tools focus on the overview, doctor
              directory, and payment records.
            </p>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-24 dark:bg-page">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <header className="mb-10 max-w-3xl sm:mb-12">
              <MotionReveal>
                <p className="text-sm font-semibold text-brand">Technology</p>
              </MotionReveal>
              <MotionReveal delay={0.1}>
                <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-heading sm:text-4xl">
                  Built with a modern web stack.
                </h2>
              </MotionReveal>
              <MotionReveal delay={0.2}>
                <p className="mt-4 text-sm leading-6 text-body sm:text-base">
                  The interface combines server-rendered pages with interactive
                  client components and connects to the configured backend
                  service for application data.
                </p>
              </MotionReveal>
            </header>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {technologies.map(({ name, detail, icon: Icon }, index) => (
                <MotionReveal key={name} delay={index * 0.08}>
                  <article className="h-full rounded-xl border border-border bg-surface p-5 dark:bg-surface-subtle/50">
                    <Icon className="size-5 text-brand" aria-hidden="true" />
                    <h3 className="mt-4 font-heading text-base font-semibold text-heading">
                      {name}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-body">{detail}</p>
                  </article>
                </MotionReveal>
              ))}
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-border bg-white p-5 dark:bg-page">
                <CircleDollarSign
                  className="mt-0.5 size-5 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <p className="text-sm leading-6 text-body">
                  Stripe is the planned payment provider, and its checkout
                  screen lists card, Apple Pay, and Google Pay. The backend
                  checkout endpoint is not connected yet, so payments are not
                  active in the app.
                </p>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-border bg-white p-5 dark:bg-page">
                <Video
                  className="mt-0.5 size-5 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <p className="text-sm leading-6 text-body">
                  Online and follow-up visit options are available when enabled
                  by a doctor&apos;s booking settings.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 dark:bg-page">
          <div className="mx-auto flex max-w-7xl flex-col gap-7 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-teal-50 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-10 dark:border-brand-border dark:from-brand-soft/50 dark:via-surface dark:to-surface">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-brand">
                Ready to explore?
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                Find your next step with CuraCloud.
              </h2>
              <p className="mt-2 text-sm leading-6 text-body">
                Browse doctor profiles and review the information available for
                each practice.
              </p>
            </div>
            <Link
              href="/doctors"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-brand px-5 text-sm font-semibold text-on-primary transition hover:bg-brand-end sm:self-auto"
            >
              Browse doctors
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
