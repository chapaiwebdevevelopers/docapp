import { requireRole } from '@/lib/api/token';
import React from 'react';

const PatientLayout = async({children}:{children:React.ReactNode}) => {
   await requireRole("patient")
   return children
};

export default PatientLayout;