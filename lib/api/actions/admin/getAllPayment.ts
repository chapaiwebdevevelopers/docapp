
import { actionMethod } from "../../actionmethod"

export const getAllPaymentInfo = async(query:string): Promise<unknown>=>{
    const data = await actionMethod("GET",`/payments/admin?adminId=${query}`)
    return data;
}



