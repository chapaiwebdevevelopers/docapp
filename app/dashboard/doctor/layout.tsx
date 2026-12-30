import { requireRole } from '@/lib/api/token';
import React from 'react';

const DoctorLayout = async({children}:{children:React.ReactNode}) => {
   await requireRole("doctor")
   return children
};

export default DoctorLayout;