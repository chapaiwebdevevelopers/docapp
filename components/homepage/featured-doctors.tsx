import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
  Stethoscope,
} from "lucide-react"

import DoctorPortrait from "@/components/homepage/doctor-portrait"
import { MotionReveal } from "@/components/homepage/motion-reveal"
import type { DoctorDirectoryItem } from "@/type/doctors"

interface FeaturedDoctorsProps {
  doctors: DoctorDirectoryItem[]
  errorMessage?: string
}

function getInitials(name: string) {
  const parts = name
    .replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return "DR"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export default function FeaturedDoctors({
  doctors,
  errorMessage,
}: FeaturedDoctorsProps) {
  const visibleDoctors = doctors.slice(0, 6)

  return (
    <section
      id="doctors"
      className="relative isolate overflow-hidden border-y border-border bg-gradient-to-b from-white via-white to-slate-50 py-20 sm:py-24 dark:from-page dark:via-page dark:to-surface"
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35 dark:opacity-15"
        viewBox="0 0 1440 700"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <pattern
            id="doctor-health-grid"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M64 0H0V64"
              stroke="#67BDB7"
              strokeOpacity=".32"
              strokeWidth="1"
            />
            <circle cx="0" cy="0" r="2" fill="#42A9A3" fillOpacity=".4" />
          </pattern>
          <linearGradient id="doctor-ecg-gradient" x1="0" x2="1">
            <stop stopColor="#0EA5A0" stopOpacity=".12" />
            <stop offset=".5" stopColor="#0EA5A0" stopOpacity=".55" />
            <stop offset="1" stopColor="#0BCBC5" stopOpacity=".12" />
          </linearGradient>
        </defs>
        <path fill="url(#doctor-health-grid)" d="M0 0h1440v700H0z" />
        <path
          d="M700 188h142l24-24 24 48 36-100 42 146 30-70h180"
          stroke="url(#doctor-ecg-gradient)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <circle cx="1195" cy="188" r="7" fill="#0EA5A0" fillOpacity=".18" />
        <path
          d="M1278 350v28m-14-14h28"
          stroke="#0EA5A0"
          strokeLinecap="round"
          strokeOpacity=".3"
          strokeWidth="3"
        />
      </svg>
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-6 border-b border-border pb-8 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <MotionReveal>
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-brand uppercase">
                <span className="h-px w-8 bg-brand" aria-hidden="true" />
                Meet our doctors
              </p>
            </MotionReveal>
            <MotionReveal delay={0.1}>
              <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-heading sm:text-4xl">
                Top Rated Doctors
              </h2>
            </MotionReveal>
            <MotionReveal delay={0.2}>
              <p className="mt-3 max-w-xl text-sm leading-6 text-body sm:text-base">
                Browse the latest doctor profiles.
              </p>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-caption sm:text-sm">
                Review-based ranking will be added when patient ratings are
                available.
              </p>
            </MotionReveal>
          </div>
          <Link
            href="/doctors"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-brand-border bg-white px-4 text-sm font-semibold text-brand transition-colors hover:bg-emerald-50 lg:self-auto dark:bg-surface dark:hover:bg-surface-subtle"
          >
            View all doctors
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {visibleDoctors.length > 0 ? (
          <div className="flex flex-wrap justify-center gap-6">
            {visibleDoctors.map((doctor, index) => {
              const profileHref = `/doctors/${encodeURIComponent(doctor.id)}`
              const isVerified =
                doctor.verificationStatus === "verified" ||
                Boolean(doctor.bmdcRegistration)
              const specialty = [doctor.speciality, doctor.subSpeciality]
                .filter(Boolean)
                .join(" · ")
              const qualifications = [doctor.degrees, doctor.qualifications]
                .filter(Boolean)
                .join(" · ")
              const workplace = doctor.workplace || doctor.address

              return (
                <MotionReveal
                  key={doctor.id}
                  className="w-full max-w-sm"
                  delay={index * 0.08}
                >
                  <article className="group flex w-full flex-col overflow-hidden rounded-xl border border-border bg-white shadow-sm transition duration-200 hover:border-brand-border hover:shadow-md dark:bg-surface">
                    <div className="relative">
                      <DoctorPortrait
                        src={doctor.image}
                        name={doctor.name}
                        initials={getInitials(doctor.name)}
                      />
                      {isVerified ? (
                        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-surface/95 px-3 py-1.5 text-xs font-semibold text-brand shadow-sm backdrop-blur">
                          <BadgeCheck className="size-4" aria-hidden="true" />
                          Verified
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-start gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-brand dark:bg-brand-soft">
                          <Stethoscope className="size-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="truncate font-heading text-lg font-bold text-heading">
                            {doctor.name}
                          </h3>
                          <p className="mt-0.5 truncate text-sm font-medium text-brand">
                            {specialty || "Medical specialist"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 space-y-3 text-sm text-body">
                        {qualifications ? (
                          <p className="flex items-start gap-2">
                            <GraduationCap
                              className="mt-0.5 size-4 shrink-0 text-brand"
                              aria-hidden="true"
                            />
                            <span className="line-clamp-2">
                              {qualifications}
                            </span>
                          </p>
                        ) : null}
                        {doctor.experienceYears !== "" &&
                        doctor.experienceYears !== undefined ? (
                          <p className="flex items-center gap-2">
                            <BriefcaseBusiness
                              className="size-4 shrink-0 text-brand"
                              aria-hidden="true"
                            />
                            <span>
                              {doctor.experienceYears} years experience
                            </span>
                          </p>
                        ) : null}
                        {workplace ? (
                          <p className="flex items-start gap-2">
                            <MapPin
                              className="mt-0.5 size-4 shrink-0 text-brand"
                              aria-hidden="true"
                            />
                            <span className="line-clamp-2">{workplace}</span>
                          </p>
                        ) : null}
                      </div>

                      <Link
                        href={profileHref}
                        className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-brand-border bg-white px-4 text-sm font-semibold text-brand transition hover:bg-brand hover:text-on-primary dark:bg-surface"
                      >
                        View profile
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </MotionReveal>
              )
            })}
          </div>
        ) : (
          <p className="rounded-2xl border border-border bg-surface px-5 py-10 text-center text-sm text-body">
            {errorMessage ??
              "There are no doctor profiles to show right now. Please browse the full directory."}
          </p>
        )}
      </div>
    </section>
  )
}
