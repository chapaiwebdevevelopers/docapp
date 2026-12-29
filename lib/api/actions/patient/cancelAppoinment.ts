"use server"

import { actionMethod } from "../../actionmethod"

interface CancelAppointmentResponse {
  success: boolean
  appointmentId: string
  status: "cancelled"
  error?: string
}

export const cancelAppoimentApi = async (appointmentId: string) => {
  return actionMethod<undefined, CancelAppointmentResponse>(
    "PATCH",
    `/cancelappoinment?appointmentId=${encodeURIComponent(appointmentId)}`
  )
}