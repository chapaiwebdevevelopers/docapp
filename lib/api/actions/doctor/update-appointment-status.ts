"use server"

import { APPOINTMENT_STATUSES } from "@/const/appointment"
import { actionMethod } from "../../actionmethod"
import { getSession } from "../../token"

export const updateAppointmentStatus = async (
  appointmentId: string,
  status: string
) => {
  const session = await getSession()
  if (!session?.user?.id) {
    throw new Error("Unauthorized")
  }
  if (session.user.role !== "doctor") {
    throw new Error("Forbidden: doctors only")
  }
  if (!appointmentId.trim()) {
    throw new Error("A valid appointment ID is required")
  }
  if (!APPOINTMENT_STATUSES.some((allowedStatus) => allowedStatus === status)) {
    throw new Error("Invalid appointment status")
  }

  return actionMethod(
    "PATCH",
    `/booking/update-status?appointmentId=${encodeURIComponent(appointmentId)}&status=${encodeURIComponent(status)}`
  )
}
