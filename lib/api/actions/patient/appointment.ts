import { actionMethod } from "../../actionmethod"
import type { PendingBookingPayload } from "@/type/public/pendingorder"


export const patientAppoinment = async (
  patientId?: string,
  orderId?: string,
  doctorId?: string
): Promise<PendingBookingPayload | PendingBookingPayload[]> => {

  const params = new URLSearchParams();

  if (patientId) params.append("patientId", patientId);
  if (orderId) params.append("orderId", orderId);
  if (doctorId) params.append("doctorId", doctorId);

  return await actionMethod<
    undefined,
    PendingBookingPayload | PendingBookingPayload[]
  >(
    "GET",
    `/booking?${params.toString()}`
  );
};