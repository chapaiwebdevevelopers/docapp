"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { cancelAppoimentApi } from "@/lib/api/actions/patient/cancelAppoinment"
import { X } from "lucide-react"
import { toast } from "sonner"

interface PatientAppointmentCancelButtonProps {
  appointmentId: string
}

export default function PatientAppointmentCancelButton({
  appointmentId,
}: PatientAppointmentCancelButtonProps) {
  const router = useRouter()
  const [cancelling, setCancelling] = useState(false)

  const handleCancelAppointment = async () => {
    if (!appointmentId.trim()) {
      toast.error("This appointment cannot be canceled because its ID is missing.")
      return
    }

    setCancelling(true)
    try {
      const result = await cancelAppoimentApi(appointmentId)
      if (!result.success) {
        toast.error(result.error ?? "Could not cancel appointment.")
        return
      }

      toast.success("Appointment cancelled.")
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not cancel appointment."
      )
    } finally {
      setCancelling(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleCancelAppointment}
      disabled={cancelling}
      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-danger-border bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-danger-soft/80"
    >
      <X className="size-3.5" />
      {cancelling ? "Cancelling..." : "Cancel"}
    </button>
  )
}
