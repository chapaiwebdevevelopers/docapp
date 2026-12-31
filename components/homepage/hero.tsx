import Link from "next/link"
import {
  ArrowRight,
  CalendarDays,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react"

import { SPECIALTIES } from "@/const/specialties"
import { HealthPulse, MotionReveal } from "@/components/homepage/motion-reveal"
import TypewriterHeading from "@/components/homepage/typewriter-heading"

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-border bg-white py-20 sm:py-24 lg:py-28 dark:bg-page">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] rounded-bl-[7rem] bg-gradient-to-br from-emerald-50 via-green-50/70 to-white md:block dark:from-brand-soft/50 dark:via-surface dark:to-page"
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:gap-10 lg:px-8 xl:gap-16">
        <div>
          <MotionReveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:border-brand-border dark:bg-brand-soft dark:text-brand">
              <HealthPulse className="inline-flex">
                <HeartPulse className="size-4 text-brand" aria-hidden="true" />
              </HealthPulse>
              Healthcare, made easier
            </span>
          </MotionReveal>
          <TypewriterHeading />
          <MotionReveal delay={0.2}>
            <p className="mt-6 max-w-xl text-base leading-7 text-body sm:text-lg">
              Search doctors by specialty or location, review their profiles,
              and take the next step toward an appointment that works for you.
            </p>
          </MotionReveal>

          <MotionReveal delay={0.3}>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/doctors"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-on-primary transition hover:bg-brand-end"
              >
                <Search className="size-4" aria-hidden="true" />
                Browse doctors
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-border bg-white px-5 text-sm font-semibold text-heading transition hover:border-brand-border hover:bg-emerald-50/60 dark:bg-surface dark:hover:bg-surface-subtle"
              >
                How it works
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.4}>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-body">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4 text-brand" aria-hidden="true" />
                Doctor profile details
              </span>
              <span className="inline-flex items-center gap-2">
                <CalendarDays
                  className="size-4 text-brand"
                  aria-hidden="true"
                />
                Appointment information
              </span>
            </div>
          </MotionReveal>
        </div>

        <MotionReveal className="w-full max-w-xl md:ml-auto" delay={0.2}>
          <form
            action="/doctors"
            method="get"
            className="w-full rounded-2xl border border-border bg-white p-6 shadow-lg shadow-slate-900/5 sm:p-8 dark:bg-surface"
          >
            <div className="mb-8">
              <h2 className="font-heading text-xl font-bold text-heading">
                Find a doctor
              </h2>
              <p className="mt-1 text-sm text-body">
                Start with a specialty or a name.
              </p>
            </div>

            <label
              htmlFor="homepage-specialty"
              className="mb-2 block text-sm font-medium text-heading"
            >
              Specialty
            </label>
            <select
              id="homepage-specialty"
              name="specialty"
              defaultValue=""
              className="mb-6 h-12 w-full rounded-lg border border-border bg-white px-3.5 text-sm text-heading transition outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 dark:bg-page"
            >
              <option value="">All specialties</option>
              {SPECIALTIES.map((specialty) => (
                <option key={specialty} value={specialty}>
                  {specialty}
                </option>
              ))}
            </select>

            <label
              htmlFor="homepage-doctor-search"
              className="mb-2 block text-sm font-medium text-heading"
            >
              Doctor or location
            </label>
            <div className="relative mb-7">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-caption"
                aria-hidden="true"
              />
              <input
                id="homepage-doctor-search"
                name="search"
                type="search"
                placeholder="Name, city, or hospital"
                className="h-12 w-full rounded-lg border border-border bg-white pr-3.5 pl-10 text-sm text-heading transition outline-none placeholder:text-caption focus:border-brand focus:ring-2 focus:ring-brand/20 dark:bg-page"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-on-primary transition hover:bg-brand-end"
            >
              <Search className="size-4" aria-hidden="true" />
              Search doctors
            </button>
          </form>
        </MotionReveal>
      </div>
    </section>
  )
}
