"use server"
import type { PaymentCheckoutSummary } from "@/type/payment"
import { actionMethod } from "../../actionmethod"

export const apiPaymentUpdate = async(data: PaymentCheckoutSummary) => {
    return await actionMethod<
        PaymentCheckoutSummary,
        { success: boolean; url: string; sessionId: string }
    >("POST","create-checkout-session",data)
}