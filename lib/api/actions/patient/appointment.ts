import { actionMethod } from "../../actionmethod"
import type { PendingBookingPayload } from "@/type/public/pendingorder"


export const patientAppoinment = async (
  patientId: string
): Promise<PendingBookingPayload> => {
  return await actionMethod<undefined, PendingBookingPayload>(
    "GET",
    `/booking?patientId=${encodeURIComponent(patientId)}`
  )
}