import { requireRole } from '@/lib/api/token';
import React from 'react';
import { connection } from 'next/server';

const PatientLayout = async({children}:{children:React.ReactNode}) => {
   await connection()
   await requireRole("patient")
   return children
};

export default PatientLayout;