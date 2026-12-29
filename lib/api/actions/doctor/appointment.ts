import { actionMethod } from "../../actionmethod"

export const getDoctorAppointment =async(doctorId:string)=>{
    const result = await actionMethod("GET",`/booking?doctorId=${doctorId}`)
    return result;
}