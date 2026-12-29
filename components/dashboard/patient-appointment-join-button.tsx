"use client"

import { useEffect, useState } from "react"
import { Eye, Video } from "lucide-react"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface PatientAppointmentJoinButtonProps {
  appointmentDate: string
  appointmentTime: string
  bufferBeforeMinutes: number | null
}

function getJoinAvailableAt(
  appointmentDate: string,
  appointmentTime: string,
  bufferBeforeMinutes: number | null
) {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(appointmentDate)
  const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(appointmentTime)
  if (!dateMatch || !timeMatch || bufferBeforeMinutes === null) return null
  if (!Number.isFinite(bufferBeforeMinutes) || bufferBeforeMinutes < 0) {
    return null
  }

  const year = Number(dateMatch[1])
  const month = Number(dateMatch[2])
  const day = Number(dateMatch[3])
  const hours = Number(timeMatch[1])
  const minutes = Number(timeMatch[2])
  const appointmentAsUtc = new Date(
    Date.UTC(year, month - 1, day, hours, minutes)
  )
  if (
    appointmentAsUtc.getUTCFullYear() !== year ||
    appointmentAsUtc.getUTCMonth() !== month - 1 ||
    appointmentAsUtc.getUTCDate() !== day
  ) {
    return null
  }

  const bangladeshUtcOffsetMinutes = 6 * 60
  return (
    appointmentAsUtc.getTime() -
    bangladeshUtcOffsetMinutes * 60_000 -
    bufferBeforeMinutes * 60_000
  )
}

export default function PatientAppointmentJoinButton({
  appointmentDate,
  appointmentTime,
  bufferBeforeMinutes,
}: PatientAppointmentJoinButtonProps) {
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    const updateNow = () => setNow(Date.now())
    updateNow()
    const timer = window.setInterval(updateNow, 15_000)
    return () => window.clearInterval(timer)
  }, [])

  const joinAvailableAt = getJoinAvailableAt(
    appointmentDate,
    appointmentTime,
    bufferBeforeMinutes
  )
  const joinIsAvailable =
    joinAvailableAt !== null && now !== null && now >= joinAvailableAt
  const bufferDescription =
    joinAvailableAt === null
      ? "The appointment time or doctor's Buffer Before Appointment setting could not be loaded."
      : `Your doctor's Buffer Before Appointment is ${bufferBeforeMinutes} ${
          bufferBeforeMinutes === 1 ? "minute" : "minutes"
        }. The video join option ${
          bufferBeforeMinutes === 0
            ? "will appear at your scheduled appointment time."
            : `will appear ${bufferBeforeMinutes} ${
                bufferBeforeMinutes === 1 ? "minute" : "minutes"
              } before your scheduled appointment.`
        }`

  return (
    <div className="flex items-center gap-2">
      <Dialog>
        <DialogTrigger className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 py-1.5 text-xs font-medium text-caption">
          <Eye className="size-3.5 shrink-0" />
          <span>Instruction</span>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Appointment join instructions</DialogTitle>
            <DialogDescription>{bufferDescription}</DialogDescription>
          </DialogHeader>
          <p className="text-sm text-body">
            <span className="font-semibold text-heading">
              Buffer before appointment:
            </span>{" "}
            {bufferBeforeMinutes === null
              ? "Unavailable"
              : `${bufferBeforeMinutes} ${
                  bufferBeforeMinutes === 1 ? "minute" : "minutes"
                }`}
          </p>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>

      {joinIsAvailable ? (
        <button
          type="button"
          onClick={() =>
            toast.info(
              "Zoom and Google Meet integration will be available here very soon."
            )
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40"
        >
          <Video className="size-3.5" />
          Join
        </button>
      ) : null}
    </div>
  )
}
