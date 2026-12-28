"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  DoorOpen,
  Loader2,
  Lock,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react"
import { toast } from "sonner"

import { APPOINTMENT_STATUS_LABELS } from "@/const/appointment"
import {
  DEFAULT_ONLINE_MEETING_APP,
  PAYMENT_CURRENCY,
  PAYMENT_VISIT_TYPE_LABELS,
} from "@/const/payment"
import type { DoctorDirectoryItem } from "@/type/doctors"
import type { PaymentCheckoutSummary, StripeCheckoutPayload } from "@/type/payment"

interface StripePaymentFormProps {
  summary: PaymentCheckoutSummary
  doctor: DoctorDirectoryItem | null
  orderId: string
}

function formatMoney(amount: number) {
  return `$${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`
}

export default function StripePaymentForm({
  summary,
  doctor,
  orderId,
}: StripePaymentFormProps) {

  console.log("summary",summary)
  const [submitting, setSubmitting] = useState(false)

  const isOnlineVisit =
    summary.visitType === "video" || summary.visitType === "online_follow_up"
  const visitTypeLabel = PAYMENT_VISIT_TYPE_LABELS[summary.visitType]
  const backHref = summary.doctorId ? `/doctors/${summary.doctorId}` : "/doctors"
  const currentPaymentPath = `/payment?orderId=${orderId}`

  async function handleStripePayment() {
    if (submitting) return
    setSubmitting(true)
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : ""

      const payload: StripeCheckoutPayload = {
        ...summary,
        status: "pending",
        patientId: "", // TODO: set from authenticated session
        patientName: undefined,
        patientEmail: undefined,
        currency: PAYMENT_CURRENCY,
        successUrl: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}${currentPaymentPath}`,
      }
      console.log("Stripe Checkout Payload:", payload)

      // TODO: Implement this endpoint on your Express backend:
      // POST `${server}${PAYMENT_ENDPOINTS.createCheckoutSession}`
      // 1. Verify authenticated user & role (patient or admin).
      // 2. Re-fetch doctor settings/schedule prices on the server (never trust URL fees).
      // 3. Re-verify follow-up eligibility if `payload.isFollowUp` is true.
      // 4. Create the appointment record with status: "pending".
      // 5. Create a Stripe Checkout Session and return `{ url: session.url }`.
      // 6. On Stripe webhook (`checkout.session.completed`), update status to "paid".
      //
      // Example:
      // const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/create-checkout-session`, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(payload),
      // })
      // if (!response.ok) throw new Error("Failed to start Stripe checkout.")
      // const data = (await response.json()) as { url?: string }
      // if (!data.url) throw new Error("Missing Stripe checkout URL.")
      // window.location.href = data.url

      toast.info(
        "Stripe backend endpoint is not connected yet. Payment payload logged to console."
      )
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not start Stripe payment. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  const isDisabled = submitting || summary.totalAmount <= 0

  return (
    <section className="py-8 sm:py-10">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href={backHref}
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand transition-opacity hover:opacity-80"
        >
          <ArrowLeft className="size-4" />
          Back to appointment
        </Link>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
              Complete Payment
            </h1>
            <p className="mt-1 text-sm text-body">
              Review your appointment details and proceed securely with Stripe.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning-soft px-3 py-1 text-xs font-semibold text-warning">
            Booking Status:{" "}
            {APPOINTMENT_STATUS_LABELS[summary.status] ?? summary.status}
          </span>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-8">
          {/* Left Column: Appointment details */}
          <div className="min-w-0 space-y-6">
            {/* Appointment Summary Card */}
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div className="flex items-center gap-2">
                  <Stethoscope className="size-4 text-brand" />
                  <h2 className="font-heading text-base font-bold text-heading">
                    Appointment Summary
                  </h2>
                </div>
                <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] font-semibold text-caption">
                  {visitTypeLabel}
                </span>
              </div>

              <div className="space-y-5 p-5">
                {/* Doctor */}
                <div className="flex items-center gap-3.5">
                  <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-gradient font-heading text-lg font-bold text-on-primary shadow-avatar">
                    {doctor?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={doctor.image}
                        alt={doctor.name}
                        className="size-full object-cover object-top"
                      />
                    ) : (
                      <Stethoscope className="size-6" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-base font-bold text-heading">
                      {doctor?.name ?? "Selected Doctor"}
                    </p>
                    <p className="truncate text-xs font-semibold text-brand">
                      {doctor?.speciality || visitTypeLabel}
                    </p>
                  </div>
                </div>

                {/* Details List */}
                <div className="space-y-3 border-t border-border pt-4 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-caption">
                      <CalendarDays className="size-4 text-brand" />
                      Date
                    </span>
                    <span className="font-number font-semibold text-heading">
                      {summary.date}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-caption">
                      <Clock3 className="size-4 text-brand" />
                      Time Slot
                    </span>
                    <span className="font-number font-semibold text-heading">
                      {summary.slot}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-caption">
                      {isOnlineVisit ? (
                        <Video className="size-4 text-brand" />
                      ) : (
                        <Stethoscope className="size-4 text-brand" />
                      )}
                      Visit Type
                    </span>
                    <span className="text-right font-semibold text-heading">
                      {visitTypeLabel}
                    </span>
                  </div>

                  {!isOnlineVisit && summary.hospitalName ? (
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-caption">
                        <Building2 className="size-4 text-brand" />
                        Hospital
                      </span>
                      <span className="text-right font-semibold text-heading">
                        {summary.hospitalName}
                      </span>
                    </div>
                  ) : null}

                  {!isOnlineVisit && summary.chamber ? (
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-caption">
                        <DoorOpen className="size-4 text-brand" />
                        Room / Chamber
                      </span>
                      <span className="text-right font-semibold text-heading">
                        {summary.chamber}
                      </span>
                    </div>
                  ) : null}

                  {isOnlineVisit ? (
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-caption">
                        <Video className="size-4 text-brand" />
                        Meeting App
                      </span>
                      <span className="text-right font-semibold text-brand">
                        {DEFAULT_ONLINE_MEETING_APP}
                      </span>
                    </div>
                  ) : null}

                  {summary.isFollowUp && summary.previousVisitDate ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-caption">Previous Visit</span>
                      <span className="font-number font-semibold text-heading">
                        {summary.previousVisitDate}
                      </span>
                    </div>
                  ) : null}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2 rounded-xl bg-surface-subtle p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-caption">Consultation fee</span>
                    <span className="font-number font-semibold text-heading">
                      {formatMoney(summary.consultationFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-caption">Platform fee</span>
                    <span className="font-number font-semibold text-heading">
                      {formatMoney(summary.platformFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-2.5 text-base font-bold">
                    <span className="text-heading">Total ({PAYMENT_CURRENCY})</span>
                    <span className="font-number text-brand">
                      {formatMoney(summary.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Reason for Visit */}
            {summary.reason ? (
              <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
                <div className="border-b border-border px-5 py-4">
                  <h2 className="font-heading text-base font-bold text-heading">
                    Reason for Visit
                  </h2>
                </div>
                <p className="whitespace-pre-line p-5 text-sm leading-relaxed text-body">
                  {summary.reason}
                </p>
              </div>
            ) : null}
          </div>

          {/* Right Column: Stripe Payment */}
          <aside className="min-w-0 lg:sticky lg:top-20">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="size-4 text-brand" />
                  <h2 className="font-heading text-base font-bold text-heading">
                    Payment Method
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 text-[11px] font-semibold text-caption">
                  <Lock className="size-3" />
                  SSL Encrypted
                </span>
              </div>

              <div className="space-y-4 p-5">
                <div className="flex items-start gap-3.5 rounded-xl border-2 border-brand bg-brand-soft/40 p-4">
                  <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-on-primary shadow-xs">
                    <CreditCard className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-heading">
                        Stripe Secure Checkout
                      </p>
                      <span className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-bold tracking-wide text-brand shadow-xs">
                        stripe
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-body">
                      Pay securely with credit/debit card, Apple Pay, or Google
                      Pay on Stripe&apos;s hosted checkout page.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-subtle/50 p-3.5">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
                    <div>
                      <p className="text-xs font-semibold text-heading">
                        Protected Checkout
                      </p>
                      <p className="mt-0.5 text-[11px] text-caption">
                        Prices are re-verified on the server before charging.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-subtle/50 p-3.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
                    <div>
                      <p className="text-xs font-semibold text-heading">
                        Instant Confirmation
                      </p>
                      <p className="mt-0.5 text-[11px] text-caption">
                        Status updates from Pending to Paid automatically.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={handleStripePayment}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Redirecting to Stripe...
                    </>
                  ) : (
                    <>
                      <Lock className="size-4" />
                      Pay {formatMoney(summary.totalAmount)} with Stripe
                    </>
                  )}
                </button>

                <p className="text-center text-[11px] leading-relaxed text-caption">
                  By clicking Pay, you agree to proceed to Stripe&apos;s secure
                  checkout. Your appointment remains{" "}
                  <strong className="text-heading">Pending</strong> until payment
                  is confirmed.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
