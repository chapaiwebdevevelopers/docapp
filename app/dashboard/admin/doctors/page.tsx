import { getAllDoctors } from '@/lib/api/actions/admin/getUsersbyRole';
import type { ComponentProps } from 'react';
import DoctorsTable from '@/components/dashboard/admin/doctors-table';

type Doctor = ComponentProps<typeof DoctorsTable>['doctors'][number];
type DoctorsResponse = Doctor[] | { data?: Doctor[] };

const AllDoctorsDashboard = async () => {
    // Fetch doctors data
    const doctorsList = await getAllDoctors("doctor");
    const doctorsResponse = doctorsList as DoctorsResponse;
    const doctors = Array.isArray(doctorsResponse)
        ? doctorsResponse
        : doctorsResponse.data ?? [];

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    All Doctors (Admin)
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    Manage doctor accounts, verification statuses, and account maintenance.
                </p>
            </div>
            
            <DoctorsTable doctors={doctors} />
        </div>
    );
};

export default AllDoctorsDashboard;
