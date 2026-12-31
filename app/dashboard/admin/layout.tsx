import { requireRole } from '@/lib/api/token';
import React from 'react';
import { connection } from 'next/server';

const AdminLayout = async({children}:{children:React.ReactNode}) => {
   await connection()
   await requireRole("admin")
   return children
};

export default AdminLayout;