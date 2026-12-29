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

export interface PaymentInvoice {
  invoiceNumber: string
  invoiceDate: string | null
  orderNumber: string
  paymentDate: string | null
  patient: {
    id: string
    name: string
    phone: string
    email: string
    gender: string
    address: string
  }
  doctor: {
    id: string
    name: string
    credentials: string
    specialty: string
  }
  appointment: {
    id: string
    date: string
    slot: string
    endTime: string
    visitType: string
    hospital: string
    location: string
    room: string
  }
  charges: {
    consultationFee: number
    platformFee: number
    serviceCharge: number
    discount: number
    totalAmount: number
    amountPaid: number
    dueAmount: number
  }
  payment: {
    method: string
    status: string
    paymentIntentId: string | null
    transactionId: string
    currency: string
  }
}

// export interface StripeCheckoutPayload extends PaymentCheckoutSummary {
//   patientId: string
//   patientName?: string
//   patientEmail?: string
//   currency: string
//   successUrl: string
//   cancelUrl: string
// }
