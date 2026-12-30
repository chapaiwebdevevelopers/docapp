"use server"

import { actionMethod } from "../../actionmethod"
import { getSession } from "../../token"

export interface PrescriptionSavePayload {
  doctorId: string
  patientId: string
  appointmentId: string
  orderId?: string
  createdAt: string
  diagnosis: string
  clinicalNotes: {
    chiefComplaint: string
    symptoms: string
    medicalHistory: string
    examination: string
    treatmentPlan: string
    doctorNotes: string
  }
  medicines: Array<{
    name: string
    dosage: string
    customDosage: string
    frequency: string
    duration: string
    durationUnit: "days" | "month" | ""
    instructions: string
    customInstructions: string
  }>
  followUp: {
    interval: string
    unit: "days" | "months" | ""
    date: string
  }
}

export async function savePrescription(payload: PrescriptionSavePayload) {
  const session = await getSession()

  if (!session?.user?.id) {
    throw new Error("Unauthorized")
  }
  if (session.user.role !== "doctor") {
    throw new Error("Forbidden: doctors only")
  }
  if (payload.doctorId !== session.user.id) {
    throw new Error("The doctor ID does not match the signed-in account.")
  }
  if (!payload.appointmentId.trim()) {
    throw new Error("A valid appointment ID is required")
  }
  if (!payload.patientId.trim()) {
    throw new Error("A valid patient ID is required")
  }
  if (
    payload.medicines.some(
      (medicine) => !/^[01]{0,6}$/.test(medicine.frequency)
    )
  ) {
    throw new Error("Medicine frequency can contain only 0 and 1")
  }

  return actionMethod("POST", "/prescriptions", {
    ...payload,
    doctorId: session.user.id,
  })
}
