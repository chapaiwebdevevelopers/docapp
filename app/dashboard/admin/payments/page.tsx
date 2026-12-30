import { getAllPaymentInfo } from '@/lib/api/actions/admin/getAllPayment';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import React from 'react';

const AdminPaymentPage = async() => {
    const session = await auth.api.getSession({
  headers: await headers(),
})
    const adminId = session?.user?.id
    console.log("adminid",adminId)
    if(!adminId){
        return <div className="p-8 text-center">Please login to view all payments.</div>;
    }
    const allPayments= await getAllPaymentInfo(adminId)
    console.log("all payments",allPayments)
    return (
        <div>
            <h1>Admin Payment Page</h1>
        </div>
    );
};

export default AdminPaymentPage;