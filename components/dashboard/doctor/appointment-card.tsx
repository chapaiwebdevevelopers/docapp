"use client"

import { useRouter } from "next/navigation"
import { useState } from 'react'
import type { ChangeEvent } from "react"
import { updateAppointmentStatus } from '@/lib/api/actions/doctor/update-appointment-status'
import { APPOINTMENT_STATUSES } from '@/const/appointment'
import { CheckCircle2, Clock, Calendar, Stethoscope, Building2, MapPin, FileText, RefreshCw, Video, FileSpreadsheet, Save, Plus, X } from 'lucide-react'
import { toast } from "sonner"

interface MedicineRow {
  id: number
  medicineName: string
  dosage: string
  customDosage: string
  frequency: string
  duration: string
  durationUnit: "days" | "month"
  instructions: string
  customInstructions: string
}

const INITIAL_MEDICINES: MedicineRow[] = [
  {
    id: 1,
    medicineName: "Metformin 500 mg",
    dosage: "1",
    customDosage: "",
    frequency: "11",
    duration: "30",
    durationUnit: "days",
    instructions: "After meals",
    customInstructions: "",
  },
  {
    id: 2,
    medicineName: "Amlodipine 5 mg",
    dosage: "1",
    customDosage: "",
    frequency: "1",
    duration: "30",
    durationUnit: "days",
    instructions: "Before meals",
    customInstructions: "",
  },
  {
    id: 3,
    medicineName: "Atorvastatin 10 mg",
    dosage: "1",
    customDosage: "",
    frequency: "1",
    duration: "30",
    durationUnit: "days",
    instructions: "At night",
    customInstructions: "",
  },
]

function calculateFollowUpDate(
  createdAt: Date | null,
  interval: string,
  unit: "days" | "months"
) {
  const amount = Number(interval)
  if (!createdAt || !Number.isSafeInteger(amount) || amount < 1) return ""

  const followUpDate = new Date(createdAt)
  if (unit === "days") {
    followUpDate.setDate(followUpDate.getDate() + amount)
  } else {
    const originalDay = followUpDate.getDate()
    followUpDate.setDate(1)
    followUpDate.setMonth(followUpDate.getMonth() + amount)
    const lastDayOfMonth = new Date(
      followUpDate.getFullYear(),
      followUpDate.getMonth() + 1,
      0
    ).getDate()
    followUpDate.setDate(Math.min(originalDay, lastDayOfMonth))
  }

  if (!Number.isFinite(followUpDate.getTime())) return ""

  const year = followUpDate.getFullYear()
  const month = String(followUpDate.getMonth() + 1).padStart(2, "0")
  const day = String(followUpDate.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

interface AppointmentItem {
  _id?: string
  doctorId: string
  patientId: string
  date: string
  slot: string
  endTime: string
  visitType?: string
  isFollowUp?: boolean
  previousVisitDate?: string
  followUpEligibilityDays?: number | null
  followUpEligible?: boolean
  hospitalId?: string
  hospitalName?: string
  hospitalLocation?: string
  chamber?: string
  reason?: string
  consultationFee?: number
  platformFee?: number
  totalAmount?: number
  status?: string
  instruction?: string
  paymentMethod?: string
  paymentStatus?: string
}

interface StatusUpdateButtonProps {
  appointmentId: string
  currentStatus: string
}

function StatusUpdateButton({ appointmentId, currentStatus }: StatusUpdateButtonProps) {
  const [updating, setUpdating] = useState(false)
  const router = useRouter()

  const handleStatusChange = async (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const select = event.currentTarget
    const newStatus = select.value
    if (newStatus === currentStatus) return
    if (!APPOINTMENT_STATUSES.some((status) => status === newStatus)) {
      select.value = currentStatus
      return
    }

    setUpdating(true)
    try {
      await updateAppointmentStatus(appointmentId, newStatus)
      router.refresh()
    } catch (err) {
      console.error("Failed to update appointment status:", err)
      alert("Failed to update status. Please try again.")
      select.value = currentStatus
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {updating ? (
        <RefreshCw
          aria-label="Updating appointment status"
          className="size-4 animate-spin text-brand"
        />
      ) : null}
      <select
        key={currentStatus}
        aria-label={`Update appointment status, current status ${currentStatus}`}
        defaultValue={currentStatus}
        disabled={updating}
        onChange={(event) => void handleStatusChange(event)}
        className="h-9 min-w-36 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-brand/15 disabled:cursor-wait disabled:opacity-60"
      >
        {!APPOINTMENT_STATUSES.some((status) => status === currentStatus) ? (
          <option value={currentStatus} disabled>
            {currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}{" "}
            (current)
          </option>
        ) : null}
        {APPOINTMENT_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </option>
        ))}
      </select>
    </div>
  )
}

export default function DoctorAppointmentCard({
  appointment,
}: {
  appointment: AppointmentItem
}) {
  const router = useRouter()
  const [modalOpen, setModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'notes' | 'rx'>('notes')
  const [saving, setSaving] = useState(false)

  // Clinical Notes form state (initial demo data)
  const [notesForm, setNotesForm] = useState({
    chiefComplaint: 'Frequent urination, excessive thirst, fatigue for 2 weeks',
    symptoms: 'Polyuria, polydipsia, blurred vision, mild headache',
    medicalHistory: 'Hypertension since 2018, no previous diabetes, no surgeries',
    examination: 'BP 148/92 mmHg, BMI 31.2, random blood sugar 246 mg/dL, foot exam normal',
    diagnosis: 'Type 2 Diabetes Mellitus (newly diagnosed), Essential Hypertension',
    treatmentPlan: 'Start Metformin + Amlodipine + Atorvastatin, lifestyle modification, diabetic diet',
    doctorNotes: 'Monitor blood glucose twice weekly, reduce salt intake, 30 min walking daily',
  })

  const [followUpInterval, setFollowUpInterval] = useState("")
  const [followUpUnit, setFollowUpUnit] = useState<"days" | "months">("days")
  const [prescriptionCreatedAt, setPrescriptionCreatedAt] = useState<Date | null>(null)
  const [medicines, setMedicines] = useState<MedicineRow[]>(INITIAL_MEDICINES)
  const [nextMedicineId, setNextMedicineId] = useState(INITIAL_MEDICINES.length + 1)
  const followUpDate = calculateFollowUpDate(
    prescriptionCreatedAt,
    followUpInterval,
    followUpUnit
  )

  const paymentStatus = appointment.paymentStatus?.trim() ?? ""
  const isPaymentPaid = paymentStatus.toLowerCase() === "paid"

  const statusColor =
    appointment.status === "approved" || appointment.status === "completed"
      ? "bg-success-soft text-success border-success-border"
      : appointment.status === "cancelled"
        ? "bg-danger-soft text-danger border-danger-border"
        : appointment.status === "paid"
          ? "bg-warning-soft text-warning border-warning-border"
          : appointment.status === "reschedule"
            ? "bg-brand-soft text-brand border-brand-border"
            : "bg-surface-subtle text-heading border-border"

  const handleSaveNotes = async () => {
    setSaving(true)
    try {
      // TODO: replace with your real API call
      // await saveClinicalNotes(appointment._id, notesPayload)
      const createdAt = prescriptionCreatedAt ?? new Date()
      const notesPayload = {
        ...notesForm,
        prescriptionCreatedAt: createdAt.toISOString(),
        followUpDate: calculateFollowUpDate(
          createdAt,
          followUpInterval,
          followUpUnit
        ),
      }
      console.log('Save Clinical Notes:', appointment._id, notesPayload)
      toast.success('Clinical notes saved successfully')
      router.refresh()
    } catch (err) {
      console.error('Failed to save clinical notes:', err)
      toast.error('Failed to save clinical notes')
    } finally {
      setSaving(false)
    }
  }

  const updateMedicine = (id: number, changes: Partial<MedicineRow>) => {
    setMedicines((current) =>
      current.map((medicine) =>
        medicine.id === id ? { ...medicine, ...changes } : medicine
      )
    )
  }

  return (
    <div className="group flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-xs transition-all hover:border-brand/40 hover:shadow-md">
      <div className="space-y-4">
        {/* Header: Visit Type & Status */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-subtle px-3 py-1 text-xs font-semibold text-heading uppercase tracking-wider">
            <Stethoscope className="size-3.5 text-brand" />
            {appointment.visitType?.replace("_", " ") || "Consultation"}
          </span>
          <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold capitalize ${statusColor}`}>
            <CheckCircle2 className="size-3.5" />
            {appointment.status || "Pending"}
          </span>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-3 rounded-2xl bg-surface-subtle/50 p-3 text-xs">
          <div className="flex items-center gap-2 text-body">
            <Calendar className="size-4 text-brand shrink-0" />
            <span className="font-semibold text-heading">{appointment.date || "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 text-body">
            <Clock className="size-4 text-brand shrink-0" />
            <span className="font-semibold text-heading">
              {appointment.slot} {appointment.endTime ? `- ${appointment.endTime}` : ""}
            </span>
          </div>
        </div>

        {/* Patient / Hospital */}
        <div className="space-y-1.5 text-xs text-body">
          <div className="flex items-center gap-2">
            <Stethoscope className="size-4 text-brand shrink-0" />
            <span className="font-medium text-heading truncate">Patient ID:</span>
            <span className="text-body truncate">{appointment.patientId}</span>
          </div>
          {(appointment.hospitalName || appointment.chamber || appointment.hospitalLocation) && (
            <>
              {appointment.hospitalName && (
                <div className="flex items-center gap-2">
                  <Building2 className="size-4 text-caption shrink-0" />
                  <span className="font-medium text-heading truncate">{appointment.hospitalName}</span>
                </div>
              )}
              {appointment.chamber && (
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-caption shrink-0">Chamber:</span>
                  <span className="truncate">{appointment.chamber}</span>
                </div>
              )}
              {appointment.hospitalLocation && (
                <div className="flex items-center gap-2">
                  <MapPin className="size-4 text-caption shrink-0" />
                  <span className="truncate">{appointment.hospitalLocation}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Reason / Notes */}
        {appointment.reason && (
          <div className="rounded-xl border border-border bg-surface p-3 text-xs text-body">
            <div className="flex items-center gap-1.5 font-semibold text-heading mb-1">
              <FileText className="size-3.5 text-brand" />
              <span>Reason for visit:</span>
            </div>
            <p className="line-clamp-2 text-caption">{appointment.reason}</p>
          </div>
        )}

        {/* Payment Info */}
        <div className="mt-4 rounded-xl border border-border bg-surface p-3 text-xs text-body">
          <div className="flex items-center gap-1.5 font-semibold text-heading mb-1">
            <FileText className="size-3.5 text-brand" />
            <span>Payment</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-body">Status:</span>
              <span className={`font-semibold capitalize ${isPaymentPaid ? "text-success" : "text-destructive"}`}>
                {paymentStatus || "Unknown"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-body">Amount:</span>
              <span className="font-bold text-heading">${(appointment.totalAmount ?? appointment.consultationFee ?? 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body">Method:</span>
              <span className="text-body capitalize">{appointment.paymentMethod || "—"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Action */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
        <span className="font-semibold capitalize text-heading">
          {appointment.paymentMethod?.trim() || "—"}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {appointment.visitType === "video" ? (
            <button
              type="button"
              onClick={() =>
                toast.info(
                  "Zoom and Google Meet integration will be available here very soon."
                )
              }
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40"
            >
              <Video aria-hidden="true" className="size-3.5" />
              Join Video
            </button>
          ) : null}
          {/* Prescription icon button right beside Join Video */}
          <button
            type="button"
            onClick={() => {
              setPrescriptionCreatedAt(new Date())
              setModalOpen(true)
            }}
            title="View / Edit Clinical Notes & Prescription"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand transition-colors hover:bg-brand-border/40"
          >
            <FileSpreadsheet aria-hidden="true" className="size-4" />
          </button>
          <StatusUpdateButton
            appointmentId={appointment._id ?? ""}
            currentStatus={appointment.status || "pending"}
          />
        </div>
      </div>

      {/* ===================== ALERT DIALOG / MODAL ===================== */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-prescription-title"
            className="flex max-h-[90vh] min-h-[560px] w-full max-w-5xl flex-col rounded-2xl border border-border bg-surface p-0 text-heading shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between rounded-t-2xl border-b border-border bg-surface-subtle px-6 py-4">
              <h3 id="appointment-prescription-title" className="text-base font-bold text-heading">
                Patient Clinical & Prescription Details
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close patient clinical and prescription details"
                className="text-caption transition-colors hover:text-heading"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-border bg-surface-subtle px-6 py-3">
              <button
                type="button"
                onClick={() => setActiveTab('notes')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === 'notes'
                    ? 'bg-brand text-on-primary'
                    : 'bg-transparent text-body hover:bg-surface'
                }`}
              >
                Clinical Notes & Assessment
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('rx')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === 'rx'
                    ? 'bg-brand text-on-primary'
                    : 'bg-transparent text-body hover:bg-surface'
                }`}
              >
                Prescription
              </button>
            </div>

            {/* Scrollable tab content */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* TAB 1: Clinical Notes & Assessment (A4 field-card style) */}
              {activeTab === 'notes' && (
                <div className="space-y-3 text-sm">
                  {[
                    { label: 'Chief Complaint', sub: '(রোগীর প্রধান সমস্যা)', key: 'chiefComplaint' },
                    { label: 'Symptoms', sub: '(রোগীর লক্ষণ)', key: 'symptoms' },
                    { label: 'Medical History', sub: '(পূর্বের রোগের ইতিহাস)', key: 'medicalHistory' },
                    { label: 'Examination', sub: '(ডাক্তার কী পরীক্ষা করেছেন)', key: 'examination' },
                    { label: 'Diagnosis', sub: '(রোগ নির্ণয়)', key: 'diagnosis' },
                    { label: 'Treatment Plan', sub: '(চিকিৎসার পরিকল্পনা)', key: 'treatmentPlan' },
                    { label: 'Doctor Notes', sub: '(ডাক্তারের অতিরিক্ত মন্তব্য)', key: 'doctorNotes' },
                  ].map(({ label, sub, key }) => (
                    <div key={key} className="rounded-lg border border-border bg-surface p-3">
                      <label className="mb-1 block font-semibold text-[10px] uppercase tracking-wider text-caption">
                        {label} <span className="ml-1 font-normal text-caption">{sub}</span>
                      </label>
                      <textarea
                        value={notesForm[key as keyof typeof notesForm]}
                        onChange={(e) => setNotesForm((prev) => ({ ...prev, [key]: e.target.value }))}
                        rows={2}
                        className="w-full resize-none rounded-lg border border-border bg-surface-subtle px-2.5 py-1.5 text-xs text-heading outline-none transition-colors focus:border-brand focus:ring-1 focus:ring-brand"
                      />
                    </div>
                  ))}
                  <div className="rounded-lg border border-border bg-surface p-3">
                    <label className="mb-2 block font-semibold text-[10px] uppercase tracking-wider text-caption">
                      Follow-up Date <span className="ml-1 font-normal text-caption">(পরবর্তী সাক্ষাতের তারিখ)</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        aria-label="Follow-up interval"
                        type="number"
                        min="1"
                        step="1"
                        value={followUpInterval}
                        onChange={(event) => setFollowUpInterval(event.target.value)}
                        placeholder="e.g. 14"
                        className="h-9 w-28 rounded-lg border border-border bg-surface-subtle px-2.5 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-1 focus:ring-brand"
                      />
                      <span className="text-xs text-body">later</span>
                      <select
                        aria-label="Follow-up interval unit"
                        value={followUpUnit}
                        onChange={(event) => setFollowUpUnit(event.target.value === "months" ? "months" : "days")}
                        className="h-9 rounded-lg border border-border bg-surface-subtle px-2.5 text-xs text-heading outline-none focus:border-brand focus:ring-1 focus:ring-brand"
                      >
                        <option value="days">Days</option>
                        <option value="months">Months</option>
                      </select>
                    </div>
                    <p className="mt-2 text-xs text-body">
                      Calculated from the prescription creation date:{" "}
                      {followUpDate ? (
                        <time dateTime={followUpDate} className="font-semibold text-heading">
                          {followUpDate}
                        </time>
                      ) : (
                        <span className="text-caption">Enter an interval to calculate the date</span>
                      )}
                    </p>
                  </div>
                  <div className="pt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={handleSaveNotes}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-60"
                    >
                      <Save className="size-3.5" />
                      {saving ? 'Saving...' : 'Save Clinical Notes'}
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: Prescription */}
              {activeTab === 'rx' && (
                <div className="space-y-4 text-sm">
                  <section aria-labelledby="medicine-dosage-title">
                    <h4 id="medicine-dosage-title" className="mb-3 font-heading text-sm font-bold text-heading">
                      Medicine &amp; Dosage
                    </h4>
                    <div className="overflow-hidden rounded-xl border border-border bg-surface">
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] border-collapse text-left">
                          <thead className="border-b border-border bg-surface-subtle text-[10px] uppercase tracking-wider text-body">
                            <tr>
                              <th className="w-10 p-3" scope="col" aria-label="Row number" />
                              <th className="p-3" scope="col">Medicine Name</th>
                              <th className="w-40 p-3" scope="col">
                                Dosage <span className="font-normal normal-case text-caption">(কতটুকু)</span>
                              </th>
                              <th className="w-40 p-3" scope="col">
                                Frequency <span className="font-normal normal-case text-caption">(দিনে কতবার)</span>
                              </th>
                              <th className="w-36 p-3" scope="col">
                                Duration <span className="font-normal normal-case text-caption">(কত দিন)</span>
                              </th>
                              <th className="p-3" scope="col">
                                Instructions <span className="font-normal normal-case text-caption">(খাবারের আগে/পরে)</span>
                              </th>
                              <th className="w-12 p-3" scope="col" aria-label="Actions" />
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border text-heading">
                            {medicines.map((medicine, index) => (
                              <tr key={medicine.id}>
                                <td className="p-3 text-center text-xs font-semibold text-caption">{index + 1}</td>
                                <td className="p-3">
                                  <input
                                    aria-label={`Medicine name, row ${index + 1}`}
                                    value={medicine.medicineName}
                                    onChange={(event) => updateMedicine(medicine.id, { medicineName: event.target.value })}
                                    placeholder="Medicine name"
                                    className="h-9 w-full min-w-40 rounded-lg border border-border bg-surface px-2.5 text-xs text-heading outline-none transition-colors placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                                  />
                                </td>
                                <td className="p-3">
                                  <div className="space-y-2">
                                    <select
                                      aria-label={`Dosage, row ${index + 1}`}
                                      value={medicine.dosage}
                                      onChange={(event) => updateMedicine(medicine.id, { dosage: event.target.value })}
                                      className="h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                                    >
                                      <option value="1">1 tablet</option>
                                      <option value="1/2">1/2 tablet</option>
                                      <option value="1/3">1/3 tablet</option>
                                      <option value="1/4">1/4 tablet</option>
                                      <option value="2">2 tablets</option>
                                      <option value="1 tsp">1 tsp</option>
                                      <option value="2 tsp">2 tsp</option>
                                      <option value="__custom__">Custom…</option>
                                    </select>
                                    {medicine.dosage === "__custom__" && (
                                      <input
                                        aria-label={`Custom dosage, row ${index + 1}`}
                                        value={medicine.customDosage}
                                        onChange={(event) => updateMedicine(medicine.id, { customDosage: event.target.value })}
                                        placeholder="Type dosage…"
                                        className="h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                                      />
                                    )}
                                  </div>
                                </td>
                                <td className="p-3">
                                  <div className="space-y-1">
                                    <input
                                      aria-label={`Frequency, row ${index + 1}`}
                                      inputMode="numeric"
                                      maxLength={6}
                                      value={medicine.frequency}
                                      onChange={(event) =>
                                        updateMedicine(medicine.id, {
                                          frequency: event.target.value.replace(/\D/g, "").slice(0, 6),
                                        })
                                      }
                                      placeholder="111"
                                      className="h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                                    />
                                    <span className="block text-center text-xs font-bold text-brand">
                                      {medicine.frequency.split("").join("+")}
                                    </span>
                                  </div>
                                </td>
                                <td className="p-3">
                                  <div className="flex gap-1.5">
                                    <input
                                      aria-label={`Duration, row ${index + 1}`}
                                      type="number"
                                      min="1"
                                      value={medicine.duration}
                                      onChange={(event) => updateMedicine(medicine.id, { duration: event.target.value })}
                                      placeholder="7"
                                      className="h-9 w-full min-w-14 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                                    />
                                    <select
                                      aria-label={`Duration unit, row ${index + 1}`}
                                      value={medicine.durationUnit}
                                      onChange={(event) => updateMedicine(medicine.id, { durationUnit: event.target.value === "month" ? "month" : "days" })}
                                      className="h-9 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                                    >
                                      <option value="days">Days</option>
                                      <option value="month">Month</option>
                                    </select>
                                  </div>
                                </td>
                                <td className="p-3">
                                  <div className="space-y-2">
                                    <select
                                      aria-label={`Instructions, row ${index + 1}`}
                                      value={medicine.instructions}
                                      onChange={(event) => updateMedicine(medicine.id, { instructions: event.target.value })}
                                      className="h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                                    >
                                      <option value="After meals">After meals</option>
                                      <option value="Before meals">Before meals</option>
                                      <option value="With meals">With meals</option>
                                      <option value="At night">At night</option>
                                      <option value="Empty stomach">Empty stomach</option>
                                      <option value="__custom__">Custom…</option>
                                    </select>
                                    {medicine.instructions === "__custom__" && (
                                      <input
                                        aria-label={`Custom instructions, row ${index + 1}`}
                                        value={medicine.customInstructions}
                                        onChange={(event) => updateMedicine(medicine.id, { customInstructions: event.target.value })}
                                        placeholder="Type custom instruction…"
                                        className="h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                                      />
                                    )}
                                  </div>
                                </td>
                                <td className="p-3 text-center">
                                  <button
                                    type="button"
                                    aria-label={`Remove medicine row ${index + 1}`}
                                    onClick={() => setMedicines((current) => current.filter((row) => row.id !== medicine.id))}
                                    className="inline-flex size-8 items-center justify-center rounded-lg text-caption transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30"
                                  >
                                    <X aria-hidden="true" className="size-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                            {medicines.length === 0 && (
                              <tr>
                                <td colSpan={7} className="p-6 text-center text-xs text-caption">
                                  No medicines added yet.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                      <div className="flex items-center justify-between border-t border-border bg-surface-subtle px-4 py-3">
                        <span className="text-xs text-body">Add, edit or remove medicine rows</span>
                        <button
                          type="button"
                          onClick={() => {
                            setMedicines((current) => [
                              ...current,
                              {
                                id: nextMedicineId,
                                medicineName: "",
                                dosage: "1",
                                customDosage: "",
                                frequency: "",
                                duration: "",
                                durationUnit: "days",
                                instructions: "After meals",
                                customInstructions: "",
                              },
                            ])
                            setNextMedicineId((current) => current + 1)
                          }}
                          aria-label="Add medicine row"
                          title="Add medicine"
                          className="inline-flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand transition-colors hover:bg-brand-border/40 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30"
                        >
                          <Plus aria-hidden="true" className="size-4" />
                        </button>
                      </div>
                    </div>
                    </section>
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        toast.info("Prescription saving is not connected to the server yet.")
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-on-primary transition-opacity hover:opacity-90"
                    >
                      <Save aria-hidden="true" className="size-3.5" />
                      Save Prescription
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end rounded-b-2xl border-t border-border bg-surface-subtle px-6 py-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-on-primary transition-opacity hover:opacity-90"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}