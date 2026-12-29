import { actionMethod } from "../../actionmethod"
import type { PaymentInvoice } from "@/type/payment"

export const getPaymentInfo = async(patientId:string,doctorId?:string)=>{
    const params = doctorId ? `&doctorId=${doctorId}` : ""
    const data = await actionMethod("GET",`/payments?patientId=${patientId}${params}`)
    return data;
}
