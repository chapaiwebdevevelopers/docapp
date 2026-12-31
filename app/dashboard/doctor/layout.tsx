import { requireRole } from '@/lib/api/token';
import React from 'react';
import { connection } from 'next/server';

const DoctorLayout = async({children}:{children:React.ReactNode}) => {
   await connection()
   await requireRole("doctor")
   return children
};

export default DoctorLayout;