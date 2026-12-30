import { actionMethod } from "../../actionmethod"


export const getPaymentInfo = async(patientId?:string,doctorId?:string)=>{
    const params = doctorId ? `&doctorId=${doctorId}` : ""
    const data = await actionMethod("GET",`/payments?patientId=${patientId}${params}`)
    return data;
}
