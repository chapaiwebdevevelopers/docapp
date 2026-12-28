import type { AppointmentStatus } from "@/type/appointment"

export type PaymentVisitType =
  | "in_person"
  | "video"
  | "follow_up"
  | "online_follow_up"

export interface PaymentCheckoutSummary {
  status: AppointmentStatus
  doctorId: string
  patientId: string
  date: string
  slot: string
  endTime: string
  visitType: PaymentVisitType
  isFollowUp: boolean
  previousVisitDate?: string
  hospitalId?: string
  hospitalName?: string
  hospitalLocation?: string
  chamber?: string
  reason: string
  consultationFee: number
  platformFee: number
  totalAmount: number
  instruction: string
}

// export interface StripeCheckoutPayload extends PaymentCheckoutSummary {
//   patientId: string
//   patientName?: string
//   patientEmail?: string
//   currency: string
//   successUrl: string
//   cancelUrl: string
// }
