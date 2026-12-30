"use client"

import React, { useState } from 'react';
import { DOCTOR_VERIFICATION_STATUSES, STATUS_LABELS, STATUS_COLORS, DoctorVerificationStatus } from '@/const/doctor-verification';
import { toast } from 'sonner';
import { Eye } from 'lucide-react';
import DoctorDetailsModal from './doctor-details-modal';
import { updateDoctorStatus } from '@/lib/api/actions/admin/doctorVerify';

interface Experience {
  position: string;
  workplace: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description?: string;
}

interface DegreeCertificate {
  name: string;
  url: string;
}

interface Doctor {
  _id: string;
  name?: string;
  email?: string;
  emailVerified?: boolean;
  phone?: string;
  dateOfBirth?: string;
  identityDocument?: string;
  bmdcRegistration?: string;
  bmdcCertificate?: string;
  verificationStatus?: DoctorVerificationStatus;
  status?: string;
  createdAt?: string;
  degrees?: string[];
  degreeCertificates?: DegreeCertificate[];
  qualifications?: string[];
  specialty?: string;
  subSpeciality?: string;
  experienceYears?: number;
  experiences?: Experience[];
}

interface DoctorsTableProps {
  doctors: Doctor[];
}

export default function DoctorsTable({ doctors: initialDoctors }: DoctorsTableProps) {
  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  // Handle Verification Status Change
  const handleStatusChange = async (doctorId: string, newStatus: DoctorVerificationStatus) => {
    setLoadingId(doctorId);
    try {
      // TODO: Call backend API to update verification status
      const response =await updateDoctorStatus(doctorId, newStatus);
      console.log("doctor status",response)
      setDoctors((prev) =>
        prev.map((doc) => (doc._id === doctorId ? { ...doc, verificationStatus: newStatus } : doc))
      );
      toast.success(`Doctor status updated to ${STATUS_LABELS[newStatus]}`);
    } catch (error) {
      toast.error('Failed to update doctor status');
      console.error(error);
    } finally {
      setLoadingId(null);
    }
  };

  // Handle Maintenance Actions (e.g. Suspend, Activate, Delete)
  const handleMaintenance = async (doctorId: string, action: 'suspend' | 'activate' | 'delete') => {
    setLoadingId(doctorId);
    try {
      if (action === 'delete') {
        if (!confirm('Are you sure you want to delete this doctor?')) return;
        // await deleteDoctor(doctorId);
        setDoctors((prev) => prev.filter((doc) => doc._id !== doctorId));
        toast.success('Doctor deleted successfully');
      } else {
        const newStatus = action === 'suspend' ? 'suspended' : 'approved';
        // await updateDoctorStatus(doctorId, newStatus);
        setDoctors((prev) =>
          prev.map((doc) => (doc._id === doctorId ? { ...doc, verificationStatus: newStatus } : doc))
        );
        toast.success(`Doctor ${action}d successfully`);
      }
    } catch (error) {
      toast.error(`Failed to ${action} doctor`);
      console.error(error);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm border-collapse">
        <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
          <tr>
            <th className="p-4">Name</th>
            <th className="p-4">Contact</th>
            <th className="p-4">Specialty</th>
            <th className="p-4">Verification Status</th>
            <th className="p-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-800">
          {doctors.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-8 text-center text-slate-500">
                No doctors found.
              </td>
            </tr>
          ) : (
            doctors.map((doctor) => {
              const currentStatus = doctor.verificationStatus || 'unverified';
              return (
                <tr key={doctor._id} className="hover:bg-slate-50/50 transition">
                  <td className="p-4">
                    <div className="font-semibold text-slate-900">{doctor.name || 'N/A'}</div>
                    <div className="text-xs text-slate-500">ID: {doctor._id}</div>
                  </td>
                  <td className="p-4">
                    <div>{doctor.email || 'N/A'}</div>
                    <div className="text-xs text-slate-500">{doctor.phone || 'N/A'}</div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                      {doctor.specialty || 'General'}
                    </span>
                  </td>
                  <td className="p-4">
                    <select
                      value={currentStatus}
                      disabled={loadingId === doctor._id}
                      onChange={(e) => handleStatusChange(doctor._id, e.target.value as DoctorVerificationStatus)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg border outline-none cursor-pointer transition ${
                        STATUS_COLORS[currentStatus] || 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {DOCTOR_VERIFICATION_STATUSES.map((status) => (
                        <option key={status} value={status} className="bg-white text-slate-900">
                          {STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {/* View Profile Action */}
                    <button
                      onClick={() => setSelectedDoctor(doctor)}
                      className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition inline-flex items-center justify-center"
                      title="View Doctor Profile"
                    >
                      <Eye className="size-4" />
                    </button>
                    
                    {/* Maintenance Action Buttons */}
                    {currentStatus === 'suspended' ? (
                      <button
                        onClick={() => handleMaintenance(doctor._id, 'activate')}
                        disabled={loadingId === doctor._id}
                        className="px-3 py-1 text-xs font-semibold bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition"
                      >
                        Activate
                      </button>
                    ) : (
                      <button
                        onClick={() => handleMaintenance(doctor._id, 'suspend')}
                        disabled={loadingId === doctor._id}
                        className="px-3 py-1 text-xs font-semibold bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200 rounded-lg transition"
                      >
                        Suspend
                      </button>
                    )}
                    <button
                      onClick={() => handleMaintenance(doctor._id, 'delete')}
                      disabled={loadingId === doctor._id}
                      className="px-3 py-1 text-xs font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 rounded-lg transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {/* Profile Details Modal */}
      {selectedDoctor && (
        <DoctorDetailsModal 
          doctor={selectedDoctor} 
          onClose={() => setSelectedDoctor(null)}
          onStatusUpdate={(id, status) => {
             setDoctors((prev) =>
               prev.map((doc) => (doc._id === id ? { ...doc, verificationStatus: status } : doc))
             );
          }}
        />
      )}
    </div>
  );
}
