export interface AdminPaymentRow {
  _id?: string
  id?: string
  orderId?: string
  orderNumber?: string
  bookingId?: string
  appointmentId?: string
  patientId?: string
  patientName?: string
  doctorId?: string
  doctorName?: string
  date?: string
  invoiceDate?: string
  slot?: string
  status?: string
  paymentStatus?: string
  paymentMethod?: string
  patient?: {
    id?: string
    name?: string
  }
  doctor?: {
    id?: string
    name?: string
  }
  appointment?: {
    id?: string
    date?: string
    slot?: string
  }
  payment?: {
    status?: string
    method?: string
  }
}
