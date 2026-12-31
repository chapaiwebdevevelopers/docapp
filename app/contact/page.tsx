import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  HeartPulse,
  MessageCircle,
  Search,
  ShieldCheck,
} from "lucide-react"

import { SiteFooter } from "@/components/homepage/home-page-sections"
import { MotionReveal } from "@/components/homepage/motion-reveal"

export const metadata: Metadata = {
  title: "Contact CuraCloud",
  description:
    "Contact CuraCloud on WhatsApp for help using the platform and exploring doctor profiles.",
}

const whatsappUrl = "https://wa.me/8801828524377"

const supportTopics = [
  {
    title: "Finding a doctor",
    description:
      "Get guidance on browsing doctor profiles and exploring specialties.",
    icon: Search,
  },
  {
    title: "Platform questions",
    description:
      "Ask about using CuraCloud features and navigating your account.",
    icon: HeartPulse,
  },
  {
    title: "Appointment tools",
    description: "Get help finding appointment information in the platform.",
    icon: CalendarCheck,
  },
]

export default function ContactPage() {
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
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Contact CuraCloud
                </p>
              </MotionReveal>
              <MotionReveal delay={0.1}>
                <h1 className="mt-6 max-w-2xl font-heading text-4xl leading-tight font-bold tracking-tight text-heading sm:text-5xl lg:text-6xl">
                  We&apos;re here to help.
                </h1>
              </MotionReveal>
              <MotionReveal delay={0.2}>
                <p className="mt-6 max-w-xl text-base leading-7 text-body sm:text-lg">
                  Have a question about using CuraCloud? Send us a message on
                  WhatsApp and tell us how we can help.
                </p>
              </MotionReveal>
              <MotionReveal delay={0.3}>
                <Link
                  href="/doctors"
                  className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-brand-end"
                >
                  Browse doctor profiles
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </MotionReveal>
            </div>

            <MotionReveal className="w-full" delay={0.15}>
              <div className="rounded-2xl border border-white/80 bg-white/90 p-6 shadow-xl shadow-teal-950/5 backdrop-blur sm:p-8 dark:border-border dark:bg-surface/90">
                <span className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-brand dark:bg-brand-soft">
                  <MessageCircle className="size-6" aria-hidden="true" />
                </span>
                <p className="mt-6 text-sm font-semibold text-brand">
                  WhatsApp support
                </p>
                <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                  Start a conversation
                </h2>
                <p className="mt-3 text-sm leading-6 text-body">
                  Message our team about the CuraCloud platform using the
                  WhatsApp number below.
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-brand-border bg-emerald-50/70 px-4 py-4 transition hover:border-brand hover:bg-emerald-50 dark:bg-brand-soft/40 dark:hover:bg-brand-soft"
                >
                  <span>
                    <span className="block text-xs font-medium text-caption">
                      WhatsApp number
                    </span>
                    <span className="mt-1 block font-heading text-lg font-bold tracking-wide text-heading">
                      +8801828524377
                    </span>
                  </span>
                  <ArrowUpRight
                    className="size-5 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-on-primary transition hover:bg-brand-end"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Chat on WhatsApp
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
                <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-caption">
                  <ShieldCheck
                    className="mt-0.5 size-4 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                  For your privacy, please don&apos;t send medical records or
                  payment details in chat.
                </p>
              </div>
            </MotionReveal>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-24 dark:bg-page">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <header className="mb-10 max-w-2xl sm:mb-12">
              <MotionReveal>
                <p className="text-sm font-semibold text-brand">
                  How can we help?
                </p>
              </MotionReveal>
              <MotionReveal delay={0.1}>
                <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-heading sm:text-4xl">
                  Get help with CuraCloud.
                </h2>
              </MotionReveal>
              <MotionReveal delay={0.2}>
                <p className="mt-4 text-sm leading-6 text-body sm:text-base">
                  Reach out with questions about the platform, doctor profiles,
                  or where to find appointment information.
                </p>
              </MotionReveal>
            </header>

            <div className="grid gap-5 md:grid-cols-3">
              {supportTopics.map(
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
      </main>
      <SiteFooter />
    </>
  )
}
