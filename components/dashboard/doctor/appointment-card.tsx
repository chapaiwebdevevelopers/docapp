"use client"

import { useRouter } from "next/navigation"
import { useState } from 'react'
import type { ChangeEvent } from "react"
import { updateAppointmentStatus } from '@/lib/api/actions/doctor/update-appointment-status'
import { APPOINTMENT_STATUSES } from '@/const/appointment'
import { CheckCircle2, Clock, Calendar, Stethoscope, Building2, MapPin, FileText, RefreshCw, Video } from 'lucide-react'
import { toast } from "sonner"

interface AppointmentItem {
  _id?: string
  doctorId: string
  patientId: string
  date: string
  slot: string
  endTime: string
  visitType?: string
  isFollowUp?: boolean
  previousVisitDate?: string
  followUpEligibilityDays?: number | null
  followUpEligible?: boolean
  hospitalId?: string
  hospitalName?: string
  hospitalLocation?: string
  chamber?: string
  reason?: string
  consultationFee?: number
  platformFee?: number
  totalAmount?: number
  status?: string
  instruction?: string
  paymentMethod?: string
  paymentStatus?: string
}

interface StatusUpdateButtonProps {
  appointmentId: string
  currentStatus: string
}

function StatusUpdateButton({ appointmentId, currentStatus }: StatusUpdateButtonProps) {
  const [updating, setUpdating] = useState(false)
  const router = useRouter()

  const handleStatusChange = async (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const select = event.currentTarget
    const newStatus = select.value
    if (newStatus === currentStatus) return
    if (!APPOINTMENT_STATUSES.some((status) => status === newStatus)) {
      select.value = currentStatus
      return
    }

    setUpdating(true)
    try {
      await updateAppointmentStatus(appointmentId, newStatus)
      router.refresh()
    } catch (err) {
      console.error("Failed to update appointment status:", err)
      alert("Failed to update status. Please try again.")
      select.value = currentStatus
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {updating ? (
        <RefreshCw
          aria-label="Updating appointment status"
          className="size-4 animate-spin text-brand"
        />
      ) : null}
      <select
        key={currentStatus}
        aria-label={`Update appointment status, current status ${currentStatus}`}
        defaultValue={currentStatus}
        disabled={updating}
        onChange={(event) => void handleStatusChange(event)}
        className="h-9 min-w-36 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-brand/15 disabled:cursor-wait disabled:opacity-60"
      >
        {!APPOINTMENT_STATUSES.some((status) => status === currentStatus) ? (
          <option value={currentStatus} disabled>
            {currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}{" "}
            (current)
          </option>
        ) : null}
        {APPOINTMENT_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </option>
        ))}
      </select>
    </div>
  )
}

export default function DoctorAppointmentCard({
  appointment,
}: {
  appointment: AppointmentItem
}) {
  const paymentStatus = appointment.paymentStatus?.trim() ?? ""
  const isPaymentPaid = paymentStatus.toLowerCase() === "paid"

  const statusColor =
    appointment.status === "approved" || appointment.status === "completed"
      ? "bg-success-soft text-success border-success-border"
      : appointment.status === "cancelled"
        ? "bg-danger-soft text-danger border-danger-border"
        : appointment.status === "paid"
          ? "bg-warning-soft text-warning border-warning-border"
          : appointment.status === "reschedule"
            ? "bg-brand-soft text-brand border-brand-border"
            : "bg-surface-subtle text-heading border-border"

  return (
    <div className="group flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-xs transition-all hover:border-brand/40 hover:shadow-md">
      <div className="space-y-4">
        {/* Header: Visit Type & Status */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-subtle px-3 py-1 text-xs font-semibold text-heading uppercase tracking-wider">
            <Stethoscope className="size-3.5 text-brand" />
            {appointment.visitType?.replace("_", " ") || "Consultation"}
          </span>
          <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold capitalize ${statusColor}`}>
            <CheckCircle2 className="size-3.5" />
            {appointment.status || "Pending"}
          </span>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-3 rounded-2xl bg-surface-subtle/50 p-3 text-xs">
          <div className="flex items-center gap-2 text-body">
            <Calendar className="size-4 text-brand shrink-0" />
            <span className="font-semibold text-heading">{appointment.date || "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 text-body">
            <Clock className="size-4 text-brand shrink-0" />
            <span className="font-semibold text-heading">
              {appointment.slot} {appointment.endTime ? `- ${appointment.endTime}` : ""}
            </span>
          </div>
        </div>

        {/* Patient / Hospital */}
        <div className="space-y-1.5 text-xs text-body">
          <div className="flex items-center gap-2">
            <Stethoscope className="size-4 text-brand shrink-0" />
            <span className="font-medium text-heading truncate">Patient ID:</span>
            <span className="text-body truncate">{appointment.patientId}</span>
          </div>
          {(appointment.hospitalName || appointment.chamber || appointment.hospitalLocation) && (
            <>
              {appointment.hospitalName && (
                <div className="flex items-center gap-2">
                  <Building2 className="size-4 text-caption shrink-0" />
                  <span className="font-medium text-heading truncate">{appointment.hospitalName}</span>
                </div>
              )}
              {appointment.chamber && (
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-caption shrink-0">Chamber:</span>
                  <span className="truncate">{appointment.chamber}</span>
                </div>
              )}
              {appointment.hospitalLocation && (
                <div className="flex items-center gap-2">
                  <MapPin className="size-4 text-caption shrink-0" />
                  <span className="truncate">{appointment.hospitalLocation}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Reason / Notes */}
        {appointment.reason && (
          <div className="rounded-xl border border-border bg-surface p-3 text-xs text-body">
            <div className="flex items-center gap-1.5 font-semibold text-heading mb-1">
              <FileText className="size-3.5 text-brand" />
              <span>Reason for visit:</span>
            </div>
            <p className="line-clamp-2 text-caption">{appointment.reason}</p>
          </div>
        )}

        {/* Payment Info */}
        <div className="mt-4 rounded-xl border border-border bg-surface p-3 text-xs text-body">
          <div className="flex items-center gap-1.5 font-semibold text-heading mb-1">
            <FileText className="size-3.5 text-brand" />
            <span>Payment</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-body">Status:</span>
              <span className={`font-semibold capitalize ${isPaymentPaid ? "text-success" : "text-destructive"}`}>
                {paymentStatus || "Unknown"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-body">Amount:</span>
              <span className="font-bold text-heading">${(appointment.totalAmount ?? appointment.consultationFee ?? 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body">Method:</span>
              <span className="text-body capitalize">{appointment.paymentMethod || "—"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Action */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
        <span className="font-semibold capitalize text-heading">
          {appointment.paymentMethod?.trim() || "—"}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {appointment.visitType === "video" ? (
            <button
              type="button"
              onClick={() =>
                toast.info(
                  "Zoom and Google Meet integration will be available here very soon."
                )
              }
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40"
            >
              <Video aria-hidden="true" className="size-3.5" />
              Join Video
            </button>
          ) : null}
          <StatusUpdateButton
            appointmentId={appointment._id ?? ""}
            currentStatus={appointment.status || "pending"}
          />
        </div>
      </div>
    </div>
  )
}
