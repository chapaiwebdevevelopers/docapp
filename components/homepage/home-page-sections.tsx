import Link from "next/link"
import {
  Activity,
  ArrowRight,
  Baby,
  Bone,
  Brain,
  CalendarCheck,
  ChevronDown,
  Eye,
  FileText,
  HeartPulse,
  LockKeyhole,
  Microscope,
  Search,
  ShieldCheck,
  Stethoscope,
  UsersRound,
  type LucideIcon,
} from "lucide-react"

import { SPECIALTIES, type Specialty } from "@/const/specialties"
import { MotionReveal } from "@/components/homepage/motion-reveal"

const specialtyDetails: Record<
  Specialty,
  { description: string; icon: LucideIcon }
> = {
  Medicine: { description: "Everyday and primary care", icon: Activity },
  Surgery: { description: "Surgical advice and care", icon: Stethoscope },
  "Gynaecology & Obstetrics": {
    description: "Women's health and maternity",
    icon: HeartPulse,
  },
  Paediatrics: { description: "Healthcare for children", icon: Baby },
  Cardiology: { description: "Heart health", icon: HeartPulse },
  Orthopaedics: { description: "Bones, joints, and mobility", icon: Bone },
  Neurology: { description: "Brain and nervous system", icon: Brain },
  Dermatology: { description: "Skin, hair, and nails", icon: Microscope },
  ENT: { description: "Ear, nose, and throat", icon: Activity },
  Ophthalmology: { description: "Eye and vision care", icon: Eye },
}

const careSteps = [
  {
    title: "Find a doctor",
    description:
      "Search by specialty or location to find profiles that fit your needs.",
    icon: Search,
  },
  {
    title: "Review your options",
    description:
      "Compare profile details and choose the doctor you want to contact.",
    icon: ShieldCheck,
  },
  {
    title: "Manage your care",
    description:
      "Keep appointment information organized in your patient dashboard.",
    icon: CalendarCheck,
  },
]

const careTools = [
  {
    title: "Clear doctor profiles",
    description:
      "Review a doctor's specialty, qualifications, experience, and location.",
    icon: Stethoscope,
  },
  {
    title: "Appointment information",
    description:
      "Find booking details and follow appointment updates from your account.",
    icon: CalendarCheck,
  },
  {
    title: "Your care, organized",
    description:
      "Access your personal appointment and prescription information from your dashboard.",
    icon: FileText,
  },
]

const frequentlyAskedQuestions = [
  {
    question: "How do I find a doctor?",
    answer:
      "Use the search form to browse by specialty or doctor name, then open a profile to review the available details.",
  },
  {
    question: "How can I request an appointment?",
    answer:
      "Open a doctor's profile and follow the appointment options listed there. Availability depends on each doctor's settings.",
  },
  {
    question: "Where can I see my appointment details?",
    answer:
      "Sign in and open your patient dashboard to review your appointment information and updates.",
  },
  {
    question: "Are doctor profiles verified?",
    answer:
      "Verification details are shown on profiles when available. Check the individual profile for its current information.",
  },
]

const footerGroups = [
  {
    title: "Explore",
    links: [
      { label: "Find doctors", href: "/doctors" },
      { label: "Specialties", href: "#specialties" },
      { label: "How it works", href: "#how-it-works" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "Sign in", href: "/signin" },
      { label: "Create an account", href: "/registration" },
      { label: "Patient dashboard", href: "/dashboard/patient" },
    ],
  },
  {
    title: "For doctors",
    links: [
      { label: "Doctor portal", href: "/dashboard/doctor" },
      { label: "Join CuraCloud", href: "/registration" },
    ],
  },
]

export function TrustBar() {
  const items = [
    { label: "Doctor profiles", icon: Stethoscope },
    { label: "Specialty search", icon: Search },
    { label: "Appointment tools", icon: CalendarCheck },
    { label: "Patient dashboard", icon: LockKeyhole },
  ]

  return (
    <section className="border-b border-border bg-white dark:bg-surface">
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-border px-4 sm:px-6 md:grid-cols-4 lg:px-8">
        {items.map(({ label, icon: Icon }) => (
          <div
            key={label}
            className="flex items-center justify-center gap-2.5 px-2 py-6 text-sm font-medium text-body sm:gap-3 sm:py-7"
          >
            <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export function SpecialtiesSection() {
  return (
    <section
      id="specialties"
      className="scroll-mt-24 bg-white py-20 sm:py-24 dark:bg-page"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Find the right care"
          title="Browse by specialty"
          description="Start with the type of care you are looking for."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SPECIALTIES.map((specialty, index) => {
            const { description, icon: Icon } = specialtyDetails[specialty]

            return (
              <MotionReveal key={specialty} delay={index * 0.04}>
                <Link
                  href={`/doctors?specialty=${encodeURIComponent(specialty)}`}
                  className="specialty-border-card group flex items-center gap-4 rounded-xl border border-border bg-white p-4 transition hover:border-brand-border hover:bg-emerald-50/50 dark:bg-surface dark:hover:bg-surface-subtle"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-brand dark:bg-brand-soft">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-heading">
                      {specialty}
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-caption">
                      {description}
                    </span>
                  </span>
                  <ArrowRight
                    className="ml-auto size-4 shrink-0 text-caption transition group-hover:translate-x-0.5 group-hover:text-brand"
                    aria-hidden="true"
                  />
                </Link>
              </MotionReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 border-y border-border bg-emerald-50/40 py-20 sm:py-24 dark:bg-surface"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="A simple process"
          title="Care starts with a clear next step"
          description="Use CuraCloud to explore doctors and keep your appointment information together."
        />
        <div className="grid gap-x-5 gap-y-12 md:grid-cols-3 md:gap-y-5">
          {careSteps.map(({ title, description, icon: Icon }, index) => (
            <MotionReveal
              key={title}
              className="relative"
              delay={0.25 + index * 0.28}
            >
              <article className="flex h-full gap-4 rounded-xl border border-border bg-white p-6 sm:p-7 dark:bg-page">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-brand dark:bg-brand-soft">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold tracking-wide text-brand">
                    STEP {index + 1}
                  </p>
                  <h3 className="mt-1 font-heading text-base font-semibold text-heading">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-body">
                    {description}
                  </p>
                </div>
              </article>
              {index < careSteps.length - 1 ? (
                <span
                  className="care-step-indicator absolute -bottom-10 left-1/2 flex size-8 -translate-x-1/2 items-center justify-center rounded-full border border-brand-border bg-white text-brand shadow-sm md:top-1/2 md:right-0 md:bottom-auto md:left-auto md:translate-x-1/2 md:-translate-y-1/2 dark:bg-page"
                  aria-hidden="true"
                >
                  <ArrowRight className="size-4 rotate-90 md:rotate-0" />
                </span>
              ) : null}
            </MotionReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FeaturesSection() {
  return (
    <section className="bg-white py-20 sm:py-24 dark:bg-page">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Designed around your care"
          title="The details you need, in one place"
          description="Simple tools help you move from searching to staying organized."
        />
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {careTools.map(({ title, description, icon: Icon }, index) => (
            <MotionReveal key={title} delay={index * 0.1}>
              <article className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-brand dark:bg-brand-soft">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-base font-semibold text-heading">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-body">
                    {description}
                  </p>
                </div>
              </article>
            </MotionReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FAQSection() {
  return (
    <section
      id="faq"
      className="scroll-mt-24 border-y border-border bg-emerald-50/40 py-20 sm:py-24 dark:bg-surface"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Helpful information"
          title="Frequently asked questions"
          description="A few quick answers to help you get started."
        />
        <div className="max-w-3xl space-y-4">
          {frequentlyAskedQuestions.map(({ question, answer }) => (
            <details
              key={question}
              className="group rounded-lg border border-border bg-white px-6 dark:bg-page"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium text-heading marker:hidden [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown
                  className="size-4 shrink-0 text-brand transition group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="pb-5 text-sm leading-6 text-body">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function CallToActionSection() {
  return (
    <section className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8 dark:bg-page">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-teal-50 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10 dark:border-brand-border dark:from-brand-soft/60 dark:via-surface dark:to-surface">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-brand">Your next step</p>
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
            Find care that fits your needs.
          </h2>
          <p className="mt-2 text-sm leading-6 text-body">
            Explore doctor profiles and choose where you would like to begin.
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
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-emerald-50/40 dark:bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-lg font-bold text-on-primary">
                +
              </span>
              <span className="font-heading text-lg font-bold text-heading">
                Cura<span className="text-brand">Cloud</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-body">
              Helping you find doctors and keep care information organized.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-brand">
              <HeartPulse className="size-4" aria-hidden="true" />
              Care made easier
            </p>
          </div>

          {footerGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-sm font-semibold text-heading">
                {group.title}
              </h2>
              <ul className="mt-3 space-y-2.5">
                {group.links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-sm text-body transition hover:text-brand"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-caption sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CuraCloud. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            <UsersRound className="size-3.5" aria-hidden="true" />
            Connecting patients and care teams
          </p>
        </div>
      </div>
    </footer>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <header className="mb-10 max-w-2xl sm:mb-12">
      <MotionReveal>
        <p className="text-sm font-semibold text-brand">{eyebrow}</p>
      </MotionReveal>
      <MotionReveal delay={0.1}>
        <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
          {title}
        </h2>
      </MotionReveal>
      <MotionReveal delay={0.2}>
        <p className="mt-4 text-sm leading-6 text-body sm:text-base">
          {description}
        </p>
      </MotionReveal>
    </header>
  )
}
