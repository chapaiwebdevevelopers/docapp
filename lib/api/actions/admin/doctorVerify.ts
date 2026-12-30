"use server"
import { actionMethod } from "../../actionmethod";

export const updateDoctorStatus=async(doctorId:string,verificationStatus:string)=>{
    const response = await actionMethod("PATCH",`/verifydoctor?doctorId=${doctorId}&verificationStatus=${verificationStatus}`)
    return response;
}