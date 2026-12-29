import { PaymentInvoice } from "@/type/payment"
import { actionMethod } from "../../actionmethod"


export const getPatientPaymentInvoice = async (
    paymentId: string,
    patientId: string
): Promise<PaymentInvoice> => {
    return actionMethod(
        "GET",
        `/payments/${encodeURIComponent(paymentId)}/invoice?patientId=${encodeURIComponent(patientId)}`
    )
}