import { actionMethod } from "../../actionmethod"

export const getPaymentInfo = async(query:string): Promise<unknown>=>{
    const data = await actionMethod("GET",`/payments?patientId=${query}`)
    return data;
}
