"use client"

import { useRouter } from "next/navigation"
import { useId, useState } from 'react'
import type { ChangeEvent } from "react"
import { updateAppointmentStatus } from '@/lib/api/actions/doctor/update-appointment-status'
import { savePrescription } from '@/lib/api/actions/doctor/prescription'
import { APPOINTMENT_STATUSES } from '@/const/appointment'
import { Button } from "@/components/ui/button"
import { CheckCircle2, Clock, Calendar, Stethoscope, Building2, MapPin, FileText, RefreshCw, Video, FileSpreadsheet, Save, Plus, X } from 'lucide-react'
import { toast } from "sonner"
import type { DoctorProfileData } from "@/type/doctor-profile"
import type { PatientProfileData } from "@/lib/api/actions/doctor/patient-profile"

interface MedicineRow {
  id: number
  medicineName: string
  dosage: string
  customDosage: string
  frequency: string
  duration: string
  durationUnit: "days" | "month" | ""
  instructions: string
  customInstructions: string
}

type DoctorPrescriptionProfile = Pick<
  DoctorProfileData,
  "name" | "degrees" | "speciality" | "bmdcRegistration"
>

const createEmptyMedicine = (id: number): MedicineRow => ({
  id,
  medicineName: "",
  dosage: "",
  customDosage: "",
  frequency: "",
  duration: "",
  durationUnit: "days",
  instructions: "",
  customInstructions: "",
})

const INITIAL_MEDICINES = [createEmptyMedicine(1)]

function calculateFollowUpDate(
  createdAt: Date | null,
  interval: string,
  unit: "days" | "months" | ""
) {
  const amount = Number(interval)
  if (!createdAt || !unit || !Number.isSafeInteger(amount) || amount < 1) return ""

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

function displayProfileValue(value: string | number | undefined | null) {
  if (typeof value === "number" && Number.isFinite(value)) return String(value)
  return typeof value === "string" && value.trim() ? value.trim() : "—"
}

interface AppointmentItem {
  _id?: string
  orderId?: string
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
  roomNo?: string
  roomNumber?: string
  orderInfo?: {
    orderId?: string
    chamber?: string
    hospital?: string
    hospitalLocation?: string
  }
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
  doctorProfile,
  patientProfile,
  patientProfileError,
}: {
  appointment: AppointmentItem
  doctorProfile: Partial<DoctorPrescriptionProfile> | null
  patientProfile: PatientProfileData | null
  patientProfileError?: string
}) {
  const notesFieldId = useId()
  const [modalOpen, setModalOpen] = useState(false)

  const [notesForm, setNotesForm] = useState({
    chiefComplaint: "",
    symptoms: "",
    medicalHistory: "",
    examination: "",
    diagnosis: "",
    treatmentPlan: "",
    doctorNotes: "",
  })

  const [followUpInterval, setFollowUpInterval] = useState("")
  const [followUpUnit, setFollowUpUnit] = useState<"days" | "months" | "">("days")
  const [prescriptionCreatedAt, setPrescriptionCreatedAt] = useState<Date | null>(null)
  const [savingPrescription, setSavingPrescription] = useState(false)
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

  const rawDoctorName = doctorProfile?.name?.trim() ?? ""
  const doctorName = rawDoctorName
    ? /^dr\.?\s/i.test(rawDoctorName)
      ? rawDoctorName
      : `Dr. ${rawDoctorName}`
    : "—"
  const doctorCredentials =
    [doctorProfile?.degrees, doctorProfile?.speciality]
      .map((value) => value?.trim())
      .filter(Boolean)
      .join(" · ") || "—"
  const chamberDetails =
    [
      appointment.orderInfo?.chamber || appointment.chamber,
      appointment.orderInfo?.hospital || appointment.hospitalName,
      appointment.orderInfo?.hospitalLocation || appointment.hospitalLocation,
    ]
      .map((value) => value?.trim())
      .filter(Boolean)
      .join(", ") || "—"
  const patientDetails = [
    { label: "Name", value: patientProfile?.name },
    { label: "Age", value: patientProfile?.age },
    { label: "Gender", value: patientProfile?.gender },
    { label: "Phone", value: patientProfile?.phone },
  ]

  const updateMedicine = (id: number, changes: Partial<MedicineRow>) => {
    setMedicines((current) =>
      current.map((medicine) =>
        medicine.id === id ? { ...medicine, ...changes } : medicine
      )
    )
  }

  const removeMedicineRow = (id: number) => {
    setMedicines((current) =>
      current.length <= 1
        ? [createEmptyMedicine(current[0]?.id ?? id)]
        : current.filter((medicine) => medicine.id !== id)
    )
  }

  const handleSavePrescription = async () => {
    if (!prescriptionCreatedAt || savingPrescription) return

    setSavingPrescription(true)
    try {
      const singlePrescription = await savePrescription({
        doctorId: appointment.doctorId,
        patientId: appointment.patientId,
        appointmentId: appointment._id ?? "",
        orderId: appointment.orderId || appointment.orderInfo?.orderId,
        createdAt: prescriptionCreatedAt.toISOString(),
        diagnosis: notesForm.diagnosis,
        clinicalNotes: {
          chiefComplaint: notesForm.chiefComplaint,
          symptoms: notesForm.symptoms,
          medicalHistory: notesForm.medicalHistory,
          examination: notesForm.examination,
          treatmentPlan: notesForm.treatmentPlan,
          doctorNotes: notesForm.doctorNotes,
        },
        medicines: medicines.map((medicine) => ({
          name: medicine.medicineName,
          dosage: medicine.dosage,
          customDosage: medicine.customDosage,
          frequency: medicine.frequency,
          duration: medicine.duration,
          durationUnit: medicine.durationUnit,
          instructions: medicine.instructions,
          customInstructions: medicine.customInstructions,
        })),
        followUp: {
          interval: followUpInterval,
          unit: followUpUnit,
          date: followUpDate,
        },
      })
      console.log("Prescription saved successfully:", singlePrescription)
      toast.success("Prescription saved.")
      setModalOpen(false)
    } catch (error) {
      console.error("Failed to save prescription:", error)
      toast.error(
        error instanceof Error ? error.message : "Failed to save prescription."
      )
    } finally {
      setSavingPrescription(false)
    }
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
            title="Open prescription"
            aria-label="Open prescription"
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

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-6 print:static print:overflow-visible print:bg-transparent print:p-0"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${notesFieldId}-prescription-title`}
            className="mx-auto my-2 flex min-h-[297mm] w-full max-w-[210mm] flex-col rounded-xl border border-border bg-surface p-5 text-heading shadow-2xl sm:my-4 sm:p-8 print:my-0 print:min-h-0 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="flex flex-col gap-3 border-b-2 border-brand pb-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Stethoscope aria-hidden="true" className="size-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand">Digital Healthcare</p>
                  <h2 id={`${notesFieldId}-prescription-title`} className="font-heading text-lg font-bold text-heading sm:text-xl">
                    Doctor Prescription
                  </h2>
                </div>
              </div>
              <div className="min-w-0 text-left sm:text-right">
                <p className="break-words text-[10px] font-semibold uppercase tracking-wider text-caption">Prescription / Order</p>
                <p className="mt-1 text-sm font-bold text-brand">
                  #{appointment.orderId || appointment.orderInfo?.orderId || "—"}
                </p>
              </div>
            </header>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <section aria-labelledby={`${notesFieldId}-doctor-info`} className="min-w-0 border-b border-border pb-4 sm:border-r sm:border-b-0 sm:pr-4">
                <h3 id={`${notesFieldId}-doctor-info`} className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-heading">
                  <Stethoscope aria-hidden="true" className="size-4 text-brand" /> Doctor Information
                </h3>
                <div className="space-y-1.5 break-words">
                  <p className="font-heading text-base font-bold text-heading">
                    {doctorName}
                  </p>
                  <p className="text-xs text-body">{doctorCredentials}</p>
                  <p className="text-xs text-body">
                    BMDC Reg. No: {displayProfileValue(doctorProfile?.bmdcRegistration)}
                    <span aria-hidden="true"> · </span>
                    Chamber: {chamberDetails}
                  </p>
                </div>
              </section>

              <section aria-labelledby={`${notesFieldId}-patient-info`} className="min-w-0 pb-1 sm:pl-1">
                <h3 id={`${notesFieldId}-patient-info`} className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-heading">
                  <FileText aria-hidden="true" className="size-4 text-brand" /> Patient Information
                </h3>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 break-words text-xs text-body">
                  {patientDetails.map(({ label, value }) => (
                    <span key={label}>
                      <span className="font-semibold text-heading">{label}:</span>{" "}
                      {displayProfileValue(value)}
                    </span>
                  ))}
                </div>
                {patientProfileError ? (
                  <p role="alert" className="mt-2 text-xs text-danger">
                    {patientProfileError}
                  </p>
                ) : !patientProfile ? (
                  <p className="mt-2 text-xs text-caption">
                    Patient profile details are unavailable.
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap justify-between gap-2 text-[10px] text-caption">
                  <span>Patient ID: {appointment.patientId || "—"}</span>
                  <span>Room: {appointment.roomNo || appointment.roomNumber || "—"}</span>
                  <span>Visit: {appointment.visitType?.replace(/_/g, " ") || "Consultation"}</span>
                </div>
              </section>
            </div>

            <section className="mt-4" aria-labelledby={`${notesFieldId}-diagnosis-title`}>
              <label id={`${notesFieldId}-diagnosis-title`} htmlFor={`${notesFieldId}-diagnosis`} className="mb-1 block text-[10px] font-semibold text-caption">
                Diagnosis <span className="ml-1 font-normal">(রোগের নাম)</span>
              </label>
              <input
                id={`${notesFieldId}-diagnosis`}
                value={notesForm.diagnosis}
                onChange={(event) => setNotesForm((current) => ({ ...current, diagnosis: event.target.value }))}
                className="w-full border-0 border-b border-border/60 bg-transparent px-0 py-1 text-sm font-medium text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-0"
              />
            </section>

            <section className="mt-5" aria-labelledby={`${notesFieldId}-medicine-title`}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 id={`${notesFieldId}-medicine-title`} className="font-heading text-sm font-bold text-heading">Medicine &amp; Dosage</h3>
                <span className="text-[10px] font-medium text-caption">Prescription details</span>
              </div>
              <div className="overflow-hidden rounded-xl border border-border bg-surface">
                <table className="w-full table-fixed border-collapse text-left md:hidden">
                  <thead className="border-b border-border bg-brand-soft/50 text-[10px] text-body">
                    <tr>
                      <th className="w-1/2 p-2" scope="col">Medicine &amp; Dosage</th>
                      <th className="w-1/2 p-2" scope="col">Frequency &amp; Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {medicines.map((medicine, index) => (
                      <tr key={medicine.id}>
                        <td className="min-w-0 p-2 align-top">
                          <div className="mb-2 flex min-w-0 items-center gap-2">
                            <span className="shrink-0 text-[10px] font-semibold text-caption">{index + 1}</span>
                            <input
                              aria-label={`Medicine name, row ${index + 1}`}
                              value={medicine.medicineName}
                              onChange={(event) => updateMedicine(medicine.id, { medicineName: event.target.value })}
                              className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                            />
                          </div>
                          <label className="mb-1 block text-[10px] font-medium text-caption">Dosage <span className="font-normal">(কতটুকু)</span></label>
                          <select
                            aria-label={`Dosage, row ${index + 1}`}
                            value={medicine.dosage}
                            onChange={(event) => updateMedicine(medicine.id, { dosage: event.target.value })}
                            className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-1.5 text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                          >
                            <option value="">Select</option>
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
                              className="mt-1.5 h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                            />
                          )}
                          <label className="mb-1 mt-2 block text-[10px] font-medium text-caption">Instructions <span className="font-normal">(খাবারের আগে/পরে)</span></label>
                          <select
                            aria-label={`Instructions, row ${index + 1}`}
                            value={medicine.instructions}
                            onChange={(event) => updateMedicine(medicine.id, { instructions: event.target.value })}
                            className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-1.5 text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                          >
                            <option value="">Select</option>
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
                              className="mt-1.5 h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                            />
                          )}
                        </td>
                        <td className="min-w-0 p-2 align-top">
                          <label className="mb-1 block text-[10px] font-medium text-caption">Frequency <span className="font-normal">(দিনে কতবার)</span></label>
                          <input
                            aria-label={`Frequency, row ${index + 1}`}
                            inputMode="numeric"
                            maxLength={6}
                            value={medicine.frequency}
                            onChange={(event) => updateMedicine(medicine.id, { frequency: event.target.value.replace(/[^01]/g, "").slice(0, 6) })}
                            placeholder="101"
                            className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                          />
                          <span className="mt-1 block text-center text-[10px] font-bold text-brand">{medicine.frequency ? medicine.frequency.split("").join("+") : "—"}</span>
                          <label className="mb-1 mt-2 block text-[10px] font-medium text-caption">Duration <span className="font-normal">(কত দিন)</span></label>
                          <input
                            aria-label={`Duration, row ${index + 1}`}
                            type="number"
                            min="1"
                            step="1"
                            value={medicine.duration}
                            onChange={(event) => updateMedicine(medicine.id, { duration: event.target.value })}
                            className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                          />
                          <select
                            aria-label={`Duration unit, row ${index + 1}`}
                            value={medicine.durationUnit}
                            onChange={(event) => updateMedicine(medicine.id, { durationUnit: event.target.value === "month" ? "month" : event.target.value === "days" ? "days" : "" })}
                            className="mt-1.5 h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                          >
                            <option value="">Unit</option>
                            <option value="days">Days</option>
                            <option value="month">Month</option>
                          </select>
                          <div className="mt-2 flex justify-end">
                            <button
                              type="button"
                              aria-label={`Remove medicine row ${index + 1}`}
                              onClick={() => removeMedicineRow(medicine.id)}
                              className="inline-flex size-8 items-center justify-center rounded-lg text-caption transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30"
                            >
                              <X aria-hidden="true" className="size-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <table className="hidden w-full table-fixed border-collapse text-left md:table">
                  <thead className="hidden border-b border-border bg-brand-soft/50 text-[10px] text-body md:table-header-group">
                    <tr>
                      <th className="w-[5%] p-2" scope="col" aria-label="Row number" />
                      <th className="w-[21%] p-2" scope="col">Medicine Name</th>
                      <th className="w-[15%] p-2" scope="col">Dosage <span className="font-normal text-caption">(কতটুকু)</span></th>
                      <th className="w-[14%] p-2" scope="col">Frequency <span className="font-normal text-caption">(দিনে কতবার)</span></th>
                      <th className="w-[17%] p-2" scope="col">Duration <span className="font-normal text-caption">(কত দিন)</span></th>
                      <th className="w-[21%] p-2" scope="col">Instructions <span className="font-normal text-caption">(খাবারের আগে/পরে)</span></th>
                      <th className="w-[7%] p-2" scope="col" aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody className="block divide-y divide-border md:table-row-group">
                    {medicines.map((medicine, index) => (
                      <tr key={medicine.id} className="grid grid-cols-2 gap-2 border-b border-border p-3 last:border-0 md:table-row md:border-b-0 md:p-0">
                        <td className="col-span-2 flex items-center justify-between text-xs font-semibold text-caption md:hidden">
                          <span>Medicine {index + 1}</span>
                          <button
                            type="button"
                            aria-label={`Remove medicine row ${index + 1}`}
                            onClick={() => removeMedicineRow(medicine.id)}
                            className="inline-flex size-8 items-center justify-center rounded-lg text-caption transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30"
                          >
                            <X aria-hidden="true" className="size-4" />
                          </button>
                        </td>
                        <td className="hidden p-2 text-center text-[10px] font-semibold text-caption md:table-cell">{index + 1}</td>
                        <td className="col-span-2 block min-w-0 p-0 md:table-cell md:p-2">
                          <label className="mb-1 block text-[10px] font-medium text-caption md:hidden">Medicine Name</label>
                          <input aria-label={`Medicine name, row ${index + 1}`} value={medicine.medicineName} onChange={(event) => updateMedicine(medicine.id, { medicineName: event.target.value })} className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15" />
                        </td>
                        <td className="block min-w-0 p-0 md:table-cell md:p-2">
                          <label className="mb-1 block text-[10px] font-medium text-caption md:hidden">Dosage <span className="font-normal">(কতটুকু)</span></label>
                          <div className="space-y-1.5">
                            <select aria-label={`Dosage, row ${index + 1}`} value={medicine.dosage} onChange={(event) => updateMedicine(medicine.id, { dosage: event.target.value })} className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-1.5 text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15">
                              <option value="">Select</option><option value="1">1 tablet</option><option value="1/2">1/2 tablet</option><option value="1/3">1/3 tablet</option><option value="1/4">1/4 tablet</option><option value="2">2 tablets</option><option value="1 tsp">1 tsp</option><option value="2 tsp">2 tsp</option><option value="__custom__">Custom…</option>
                            </select>
                            {medicine.dosage === "__custom__" && <input aria-label={`Custom dosage, row ${index + 1}`} value={medicine.customDosage} onChange={(event) => updateMedicine(medicine.id, { customDosage: event.target.value })} placeholder="Type dosage…" className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15" />}
                          </div>
                        </td>
                        <td className="block min-w-0 p-0 md:table-cell md:p-2">
                          <label className="mb-1 block text-[10px] font-medium text-caption md:hidden">Frequency <span className="font-normal">(দিনে কতবার)</span></label>
                          <input aria-label={`Frequency, row ${index + 1}`} inputMode="numeric" maxLength={6} value={medicine.frequency} onChange={(event) => updateMedicine(medicine.id, { frequency: event.target.value.replace(/[^01]/g, "").slice(0, 6) })} placeholder="101" className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15" />
                          <span className="mt-1 block text-center text-[10px] font-bold text-brand">{medicine.frequency ? medicine.frequency.split("").join("+") : "—"}</span>
                        </td>
                        <td className="block min-w-0 p-0 md:table-cell md:p-2">
                          <label className="mb-1 block text-[10px] font-medium text-caption md:hidden">Duration <span className="font-normal">(কত দিন)</span></label>
                          <div className="flex min-w-0 gap-1">
                            <input aria-label={`Duration, row ${index + 1}`} type="number" min="1" step="1" value={medicine.duration} onChange={(event) => updateMedicine(medicine.id, { duration: event.target.value })} className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15" />
                            <select aria-label={`Duration unit, row ${index + 1}`} value={medicine.durationUnit} onChange={(event) => updateMedicine(medicine.id, { durationUnit: event.target.value === "month" ? "month" : event.target.value === "days" ? "days" : "" })} className="h-9 min-w-0 max-w-16 rounded-lg border border-border bg-surface px-1 text-[10px] text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15">
                              <option value="">Unit</option><option value="days">Days</option><option value="month">Month</option>
                            </select>
                          </div>
                        </td>
                        <td className="col-span-2 block min-w-0 p-0 md:col-span-1 md:table-cell md:p-2">
                          <label className="mb-1 block text-[10px] font-medium text-caption md:hidden">Instructions <span className="font-normal">(খাবারের আগে/পরে)</span></label>
                          <select aria-label={`Instructions, row ${index + 1}`} value={medicine.instructions} onChange={(event) => updateMedicine(medicine.id, { instructions: event.target.value })} className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15">
                            <option value="">Select instruction</option><option value="After meals">After meals</option><option value="Before meals">Before meals</option><option value="With meals">With meals</option><option value="At night">At night</option><option value="Empty stomach">Empty stomach</option><option value="__custom__">Custom…</option>
                          </select>
                          {medicine.instructions === "__custom__" && <input aria-label={`Custom instructions, row ${index + 1}`} value={medicine.customInstructions} onChange={(event) => updateMedicine(medicine.id, { customInstructions: event.target.value })} placeholder="Type custom instruction…" className="mt-1.5 h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15" />}
                        </td>
                        <td className="hidden p-2 text-center md:table-cell">
                          <button type="button" aria-label={`Remove medicine row ${index + 1}`} onClick={() => removeMedicineRow(medicine.id)} className="inline-flex size-8 items-center justify-center rounded-lg text-caption transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30">
                            <X aria-hidden="true" className="size-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex items-center justify-between border-t border-border bg-surface-subtle px-3 py-2.5">
                  <span className="text-[10px] text-body">Add, edit or remove medicine rows</span>
                  <button type="button" onClick={() => { setMedicines((current) => [...current, createEmptyMedicine(nextMedicineId)]); setNextMedicineId((current) => current + 1) }} aria-label="Add medicine row" title="Add medicine" className="inline-flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand transition-colors hover:bg-brand-border/40 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30">
                    <Plus aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </div>
            </section>

            <section className="mt-5 min-w-0" aria-labelledby={`${notesFieldId}-clinical-title`}>
              <h3 id={`${notesFieldId}-clinical-title`} className="mb-2 font-heading text-sm font-bold text-heading">Clinical Notes &amp; Assessment</h3>
              <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { label: "Chief Complaint", sub: "(রোগীর প্রধান সমস্যা)", key: "chiefComplaint" },
                  { label: "Symptoms", sub: "(রোগীর লক্ষণ)", key: "symptoms" },
                  { label: "Medical History", sub: "(পূর্বের রোগের ইতিহাস)", key: "medicalHistory" },
                  { label: "Examination", sub: "(শারীরিক পরীক্ষা)", key: "examination" },
                  { label: "Treatment Plan", sub: "(চিকিৎসার পরিকল্পনা)", key: "treatmentPlan" },
                  { label: "Doctor Advice", sub: "(ডাক্তারের পরামর্শ)", key: "doctorNotes" },
                ].map(({ label, sub, key }) => (
                  <div key={key} className="min-w-0 rounded-xl border border-border bg-surface-subtle/30 p-3">
                    <label htmlFor={`${notesFieldId}-${key}`} className="mb-1.5 block text-[10px] font-semibold text-heading">{label} <span className="font-normal text-caption">{sub}</span></label>
                    <textarea id={`${notesFieldId}-${key}`} value={notesForm[key as keyof typeof notesForm]} onChange={(event) => setNotesForm((current) => ({ ...current, [key]: event.target.value }))} rows={2} className="w-full min-w-0 resize-y rounded-lg border border-border bg-surface px-2.5 py-2 text-xs leading-relaxed text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15" />
                  </div>
                ))}
                <div className="min-w-0 rounded-xl border border-brand-border bg-brand-soft/40 p-3 sm:col-span-2 lg:col-span-3">
                  <div className="mb-2">
                    <h4 className="text-xs font-bold text-heading">Follow-up Date <span className="font-normal text-caption">(পরবর্তী সাক্ষাতের তারিখ)</span></h4>
                    <p className="mt-0.5 text-[10px] text-body">Calculated from the prescription creation date.</p>
                  </div>
                  <div className="grid min-w-0 gap-2 sm:grid-cols-2 sm:items-end">
                    <div className="min-w-0">
                      <label htmlFor={`${notesFieldId}-follow-up-interval`} className="mb-1 block text-[10px] font-medium text-heading">Follow up after</label>
                      <div className="flex min-w-0 gap-2">
                        <input id={`${notesFieldId}-follow-up-interval`} type="number" min="1" step="1" value={followUpInterval} onChange={(event) => setFollowUpInterval(event.target.value)} className="h-9 w-full min-w-0 flex-1 rounded-lg border border-border bg-surface px-2.5 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15" />
                        <select aria-label="Follow-up interval unit" value={followUpUnit} onChange={(event) => setFollowUpUnit(event.target.value === "months" ? "months" : event.target.value === "days" ? "days" : "")} className="h-9 shrink-0 rounded-lg border border-border bg-surface px-2.5 text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15">
                          <option value="">Unit</option><option value="days">Days</option><option value="months">Months</option>
                        </select>
                      </div>
                    </div>
                    <div className="min-h-14 rounded-lg border border-border bg-surface px-3 py-2">
                      <span className="block text-[10px] font-medium text-caption">Calculated follow-up date</span>
                      {followUpDate ? <time dateTime={followUpDate} className="mt-1 block text-xs font-semibold text-heading">{followUpDate}</time> : <span className="mt-1 block text-[10px] text-body">Enter an interval to calculate.</span>}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="mt-auto grid gap-4 border-t border-border pt-5 sm:grid-cols-2 sm:items-end">
              <div>
                <p className="text-[10px] font-medium text-caption">Doctor&apos;s Signature / Digital Signature</p>
                <div className="mt-8 w-full max-w-48 border-t border-border" />
                <p className="mt-1 text-xs font-semibold text-heading">
                  {doctorProfile?.name || ""}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-[10px] font-medium text-caption">Prescription Date</p>
                <p className="mt-1 text-xs font-semibold text-heading">{prescriptionCreatedAt?.toLocaleDateString() || "—"}</p>
              </div>
            </div>

            <p className="mt-4 text-center text-[9px] text-caption">Digital prescription · Please follow the prescribed dosage and instructions.</p>

            <footer className="mt-5 flex flex-wrap justify-end gap-2 border-t border-border pt-4 print:hidden">
              <Button type="button" size="lg" variant="secondary" onClick={() => toast.info("Draft saving is not connected yet.")}>
                <FileText aria-hidden="true" /> Draft
              </Button>
              <Button type="button" size="lg" variant="outline" onClick={() => setModalOpen(false)}>
                <X aria-hidden="true" /> Close
              </Button>
              <Button type="button" size="lg" onClick={() => void handleSavePrescription()} disabled={savingPrescription}>
                <Save aria-hidden="true" /> {savingPrescription ? "Saving…" : "Save Prescription"}
              </Button>
            </footer>
          </div>
        </div>
      )}
    </div>
  )
}