import React, { useState } from 'react';
import { STATUS_LABELS, DOCTOR_VERIFICATION_STATUSES, STATUS_COLORS } from '@/const/doctor-verification';
import { CheckCircle2, XCircle, AlertCircle, ExternalLink, FileText, GraduationCap, Briefcase, User, Calendar, ShieldCheck } from 'lucide-react';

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
  identityDocument?: string; // URL or ID
  bmdcRegistration?: string;
  bmdcCertificate?: string; // URL
  verificationStatus?: string;
  createdAt?: string;
  degrees?: string[];
  degreeCertificates?: DegreeCertificate[];
  qualifications?: string[];
  specialty?: string;
  subSpeciality?: string;
  experienceYears?: number;
  experiences?: Experience[];
}

interface DoctorDetailsModalProps {
  doctor: Doctor;
  onClose: () => void;
  onStatusUpdate: (id: string, status: any) => void;
}

export default function DoctorDetailsModal({ doctor, onClose, onStatusUpdate }: DoctorDetailsModalProps) {
  const [currentStatus, setCurrentStatus] = useState(doctor.verificationStatus);

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    setCurrentStatus(newStatus);
    onStatusUpdate(doctor._id, newStatus);
  };
  const SectionHeader = ({ icon: Icon, title, status }: { icon: any, title: string, status?: boolean }) => (
    <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
      <div className="flex items-center gap-2">
        <Icon className="size-4 text-slate-500" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">{title}</h3>
      </div>
      {status !== undefined && (
        <div className={`flex items-center gap-1 text-[10px] font-bold ${status ? 'text-emerald-600' : 'text-rose-600'}`}>
          {status ? <CheckCircle2 className="size-3" /> : <XCircle className="size-3" />}
          {status ? 'VERIFIED' : 'PENDING'}
        </div>
      )}
    </div>
  );

  const DataField = ({ label, value, required = true, isUrl = false }: { label: string, value: any, required?: boolean, isUrl?: boolean }) => {
    let displayVal = value;
    if (Array.isArray(value)) {
      displayVal = value.join(', ');
    } else if (typeof value === 'object' && value !== null) {
      displayVal = JSON.stringify(value);
    }
    
    return (
      <div className="mb-3">
        <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
          {label} 
          {required && <span className="text-rose-500">*</span>}
        </p>
        {isUrl && displayVal ? (
          <a 
            href={displayVal} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs font-medium text-blue-600 hover:underline flex items-center gap-1 mt-0.5"
          >
            View Document <ExternalLink className="size-3" />
          </a>
        ) : (
          <p className={`text-xs font-medium mt-0.5 ${!displayVal ? 'text-slate-400 italic' : 'text-slate-900'}`}>
            {displayVal || 'Not provided'}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold">
              {doctor.name?.charAt(0) || 'D'}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{doctor.name || 'Unknown Doctor'}</h2>
              <p className="text-[10px] text-slate-500 font-medium">Verification Review Mode</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold p-2">✕</button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* 1. Mandatory Verification */}
          <section>
            <SectionHeader icon={ShieldCheck} title="Mandatory Verification" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6">
              <DataField label="Full Name" value={doctor.name} />
              <DataField label="Email Address" value={doctor.email} />
              <div className="mb-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Email Verified</p>
                <div className={`text-[10px] font-bold mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${doctor.emailVerified ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                   {doctor.emailVerified ? 'YES' : 'NO'}
                </div>
              </div>
              <DataField label="Phone Number" value={doctor.phone} />
              <DataField label="Date of Birth" value={doctor.dateOfBirth} />
              <DataField label="Identity (NID/Passport)" value={doctor.identityDocument} isUrl={true} />
              <DataField label="BMDC Registration #" value={doctor.bmdcRegistration} />
              <DataField label="BMDC Certificate" value={doctor.bmdcCertificate} isUrl={true} />
              <div className="mb-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Verification Status</p>
                <select
                  value={currentStatus}
                  onChange={handleStatusChange}
                  className="mt-1 w-full text-xs font-semibold px-2 py-1.5 rounded-lg border border-slate-200 bg-white outline-none cursor-pointer"
                >
                  {DOCTOR_VERIFICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {STATUS_LABELS[status as keyof typeof STATUS_LABELS]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* 2. Educational Verification */}
          <section>
            <SectionHeader icon={GraduationCap} title="Education & Qualifications" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
              <DataField label="Degrees" value={Array.isArray(doctor.degrees) ? doctor.degrees : (doctor.degrees ? [doctor.degrees] : [])} />
              <DataField label="Speciality" value={doctor.specialty} />
              <DataField label="Sub-Speciality" value={doctor.subSpeciality} required={false} />
              <DataField label="Qualifications" value={Array.isArray(doctor.qualifications) ? doctor.qualifications : (doctor.qualifications ? [doctor.qualifications] : [])} />
            </div>
            {/* Degree Certificates List */}
            {doctor.degreeCertificates && doctor.degreeCertificates.length > 0 && (
              <div className="mt-2 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Degree Certificates</p>
                <div className="space-y-2">
                  {doctor.degreeCertificates.map((cert, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white p-2 rounded border border-slate-200">
                      <span className="text-xs font-medium text-slate-700">{cert.name}</span>
                      <a href={cert.url} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-1">
                        VIEW <ExternalLink className="size-2.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 3. Professional Experience */}
          <section>
            <SectionHeader icon={Briefcase} title="Professional Experience" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
               <DataField label="Years of Experience" value={doctor.experienceYears ? `${doctor.experienceYears} Years` : null} required={false} />
            </div>
            {/* Experience List */}
            {doctor.experiences && doctor.experiences.length > 0 && (
              <div className="mt-2 space-y-3">
                {doctor.experiences.map((exp, idx) => (
                  <div key={idx} className="p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-xs font-bold text-slate-900">{exp.position}</p>
                      {exp.isCurrent && (
                        <span className="text-[9px] bg-blue-50 text-blue-700 border border-blue-100 px-1.5 py-0.5 rounded font-bold uppercase">Current</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 flex items-center gap-1 mb-1">
                      <Building2 className="size-3" /> {exp.workplace}
                    </p>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Calendar className="size-3" /> {exp.startDate} — {exp.isCurrent ? 'Present' : exp.endDate}
                    </p>
                    {exp.description && (
                      <p className="text-[10px] text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                        {exp.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Review Disclaimer */}
          <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3">
            <AlertCircle className="size-5 text-amber-600 shrink-0" />
            <div className="text-[11px] text-amber-800 leading-relaxed">
              <p className="font-bold mb-1 uppercase tracking-wider">Admin Review Notice</p>
              By updating the verification status, you confirm that you have manually cross-checked all mandatory, educational, and professional documents provided by the doctor.
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 rounded-b-2xl flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition"
          >
            Finish Review
          </button>
        </div>
      </div>
    </div>
  );
}

// Sub-component for icons to avoid import errors if not already available in your lucide version
function Building2({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className={className}>
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>
    </svg>
  );
}
