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
import type { VisitType } from "@/type/public/pendingorder"

interface PatientAppointmentJoinButtonProps {
  appointmentDate: string
  appointmentTime: string
  appointmentEndTime: string
  bufferBeforeMinutes: number | null
  visitType: VisitType
}

function getJoinWindow(
  appointmentDate: string,
  appointmentTime: string,
  appointmentEndTime: string,
  bufferBeforeMinutes: number | null
) {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(appointmentDate)
  const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(appointmentTime)
  const endTimeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(appointmentEndTime)
  if (
    !dateMatch ||
    !timeMatch ||
    !endTimeMatch ||
    bufferBeforeMinutes === null
  ) {
    return null
  }
  if (!Number.isFinite(bufferBeforeMinutes) || bufferBeforeMinutes < 0) {
    return null
  }

  const year = Number(dateMatch[1])
  const month = Number(dateMatch[2])
  const day = Number(dateMatch[3])
  const hours = Number(timeMatch[1])
  const minutes = Number(timeMatch[2])
  const endHours = Number(endTimeMatch[1])
  const endMinutes = Number(endTimeMatch[2])
  const appointmentStartMinutes = hours * 60 + minutes
  const appointmentEndMinutes = endHours * 60 + endMinutes
  if (appointmentEndMinutes <= appointmentStartMinutes) return null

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
  const appointmentStartsAt =
    appointmentAsUtc.getTime() - bangladeshUtcOffsetMinutes * 60_000
  return {
    opensAt: appointmentStartsAt - bufferBeforeMinutes * 60_000,
    closesAt:
      appointmentStartsAt +
      (appointmentEndMinutes - appointmentStartMinutes) * 60_000,
  }
}

export default function PatientAppointmentJoinButton({
  appointmentDate,
  appointmentTime,
  appointmentEndTime,
  bufferBeforeMinutes,
  visitType,
}: PatientAppointmentJoinButtonProps) {
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    const updateNow = () => setNow(Date.now())
    updateNow()
    const timer = window.setInterval(updateNow, 15_000)
    return () => window.clearInterval(timer)
  }, [])

  const joinWindow = getJoinWindow(
    appointmentDate,
    appointmentTime,
    appointmentEndTime,
    bufferBeforeMinutes
  )
  const joinIsAvailable =
    joinWindow !== null &&
    now !== null &&
    now >= joinWindow.opensAt &&
    now <= joinWindow.closesAt
  const bufferDescription =
    joinWindow === null
      ? "The appointment time or doctor's Buffer Before Appointment setting could not be loaded."
      : `Your doctor's Buffer Before Appointment is ${bufferBeforeMinutes} ${
          bufferBeforeMinutes === 1 ? "minute" : "minutes"
        }. The video join option ${
          bufferBeforeMinutes === 0
            ? "will appear at the scheduled start time"
            : `will appear ${bufferBeforeMinutes} ${
                bufferBeforeMinutes === 1 ? "minute" : "minutes"
              } before the scheduled start time`
        } and remain available until the appointment ends.`

  return (
    <div className="flex items-center gap-2">
      <Dialog>
        <DialogTrigger className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted px-3 py-1.5 text-xs font-medium text-body transition-colors hover:bg-muted/90">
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

      {joinIsAvailable && visitType === "video" ? (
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
