import { actionMethod } from "../../actionmethod"

export const getAllDoctors= async(roleUsers:string)=>{
    const response = await actionMethod("GET",`/users?role=${roleUsers}`)
    return response
}