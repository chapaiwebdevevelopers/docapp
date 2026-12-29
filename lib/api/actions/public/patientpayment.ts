import { actionMethod } from "../../actionmethod"
import type { PaymentInvoice } from "@/type/payment"

export const getPaymentInfo = async(query:string)=>{
    const data = await actionMethod("GET",`/payments?patientId=${query}`)
    return data;
}

export const getPatientPaymentInvoice = async (
    paymentId: string,
    patientId: string
): Promise<PaymentInvoice> => {
    return actionMethod(
        "GET",
        `/payments/${encodeURIComponent(paymentId)}/invoice?patientId=${encodeURIComponent(patientId)}`
    )
}
