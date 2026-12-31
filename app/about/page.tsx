import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  CalendarCheck,
  HeartPulse,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react"

import { SiteFooter } from "@/components/homepage/home-page-sections"
import { MotionReveal } from "@/components/homepage/motion-reveal"

export const metadata: Metadata = {
  title: "About CuraCloud",
  description:
    "Learn how CuraCloud helps patients explore doctor profiles and keep care information organized.",
}

const careJourney = [
  {
    step: "01",
    title: "Explore",
    description: "Search doctors by specialty or location.",
    icon: Search,
  },
  {
    step: "02",
    title: "Learn",
    description: "Review the information on each profile.",
    icon: ShieldCheck,
  },
  {
    step: "03",
    title: "Stay organized",
    description: "Keep appointment details in one place.",
    icon: CalendarCheck,
  },
]

const platformPillars = [
  {
    title: "Discover care options",
    description:
      "Browse doctor profiles and explore specialties to find options that fit what you are looking for.",
    icon: Search,
  },
  {
    title: "Understand profile details",
    description:
      "Review the specialty, qualifications, experience, and location information available on each profile.",
    icon: Stethoscope,
  },
  {
    title: "Keep care information close",
    description:
      "Use your dashboard to review appointment information and other details connected to your care.",
    icon: CalendarCheck,
  },
]

export default function AboutPage() {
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
                  <HeartPulse className="size-4" aria-hidden="true" />
                  About CuraCloud
                </p>
              </MotionReveal>
              <MotionReveal delay={0.1}>
                <h1 className="mt-6 max-w-2xl font-heading text-4xl leading-tight font-bold tracking-tight text-heading sm:text-5xl lg:text-6xl">
                  A clearer way to find and organize care.
                </h1>
              </MotionReveal>
              <MotionReveal delay={0.2}>
                <p className="mt-6 max-w-xl text-base leading-7 text-body sm:text-lg">
                  CuraCloud brings doctor discovery, profile information, and
                  appointment tools together in one place, helping patients take
                  their next step with more clarity.
                </p>
              </MotionReveal>
              <MotionReveal delay={0.3}>
                <div className="mt-9 flex flex-wrap gap-3">
                  <Link
                    href="/doctors"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-on-primary transition hover:bg-brand-end"
                  >
                    Explore doctors
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="#our-approach"
                    className="inline-flex h-12 items-center justify-center rounded-lg border border-border bg-white px-5 text-sm font-semibold text-heading transition hover:border-brand-border hover:bg-emerald-50/60 dark:bg-surface dark:hover:bg-surface-subtle"
                  >
                    Our approach
                  </Link>
                </div>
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
                      Your care journey
                    </p>
                    <p className="mt-0.5 text-xs text-caption">
                      Simple tools for the next step
                    </p>
                  </div>
                </div>
                <ol className="mt-2 divide-y divide-border">
                  {careJourney.map(
                    ({ step, title, description, icon: Icon }) => (
                      <li
                        key={step}
                        className="flex items-center gap-4 py-4 last:pb-1"
                      >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-brand-border bg-emerald-50 text-brand dark:bg-brand-soft">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-heading">
                            {title}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-body sm:text-sm">
                            {description}
                          </p>
                        </div>
                        <span className="text-xs font-semibold tracking-wide text-caption">
                          {step}
                        </span>
                      </li>
                    )
                  )}
                </ol>
              </div>
            </MotionReveal>
          </div>
        </section>

        <section
          id="our-approach"
          className="scroll-mt-24 bg-white py-20 sm:py-24 dark:bg-page"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <header className="mb-10 max-w-2xl sm:mb-12">
              <MotionReveal>
                <p className="text-sm font-semibold text-brand">Our approach</p>
              </MotionReveal>
              <MotionReveal delay={0.1}>
                <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-heading sm:text-4xl">
                  Healthcare information, made easier to navigate.
                </h2>
              </MotionReveal>
              <MotionReveal delay={0.2}>
                <p className="mt-4 text-sm leading-6 text-body sm:text-base">
                  Finding care can involve many small steps. CuraCloud brings
                  useful information and everyday tools together to make those
                  steps easier to follow.
                </p>
              </MotionReveal>
            </header>

            <div className="grid gap-5 md:grid-cols-3">
              {platformPillars.map(
                ({ title, description, icon: Icon }, index) => (
                  <MotionReveal key={title} delay={index * 0.1}>
                    <article className="h-full rounded-xl border border-border bg-surface p-6 transition hover:border-brand-border hover:shadow-md dark:bg-surface-subtle/50">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-brand dark:bg-brand-soft">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 font-heading text-lg font-semibold text-heading">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-body">
                        {description}
                      </p>
                    </article>
                  </MotionReveal>
                )
              )}
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-emerald-50/40 py-16 sm:py-20 dark:bg-surface">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
            <MotionReveal>
              <div className="h-full rounded-2xl border border-border bg-white p-7 sm:p-8 dark:bg-page">
                <p className="text-sm font-semibold text-brand">For patients</p>
                <h2 className="mt-3 font-heading text-2xl font-bold text-heading">
                  Explore your options at your own pace.
                </h2>
                <p className="mt-3 text-sm leading-6 text-body">
                  Browse by specialty or location, review doctor profile
                  details, and find your appointment information from your
                  dashboard.
                </p>
                <Link
                  href="/doctors"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-brand-end"
                >
                  Browse doctors
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </MotionReveal>

            <MotionReveal delay={0.12}>
              <div className="h-full rounded-2xl border border-brand-border bg-gradient-to-br from-white to-emerald-50 p-7 sm:p-8 dark:from-page dark:to-brand-soft/30">
                <p className="text-sm font-semibold text-brand">For doctors</p>
                <h2 className="mt-3 font-heading text-2xl font-bold text-heading">
                  Keep your practice information connected.
                </h2>
                <p className="mt-3 text-sm leading-6 text-body">
                  CuraCloud provides doctor portal tools for profile and
                  appointment workflows, helping keep important practice
                  information in one place.
                </p>
                <Link
                  href="/dashboard/doctor"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-brand-end"
                >
                  Visit doctor portal
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </MotionReveal>
          </div>
        </section>

        <section className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8 dark:bg-page">
          <div className="mx-auto flex max-w-7xl flex-col gap-7 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-teal-50 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-10 dark:border-brand-border dark:from-brand-soft/50 dark:via-surface dark:to-surface">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-brand">
                Start with a clear next step
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                Explore CuraCloud today.
              </h2>
              <p className="mt-2 text-sm leading-6 text-body">
                Browse doctor profiles and see how the platform can help you
                keep care information organized.
              </p>
            </div>
            <Link
              href="/doctors"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-brand px-5 text-sm font-semibold text-on-primary transition hover:bg-brand-end sm:self-auto"
            >
              Explore doctors
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
