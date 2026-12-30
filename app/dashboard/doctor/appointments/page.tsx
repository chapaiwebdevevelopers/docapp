import { getSession } from '@/lib/api/token'
import { getDoctorAppointment } from '@/lib/api/actions/doctor/appointment'
import { getDoctorProfile } from '@/lib/api/actions/doctor/profile'
import {
  getPatientProfile,
  type PatientProfileData,
} from '@/lib/api/actions/doctor/patient-profile'
import DoctorAppointmentCard from '@/components/dashboard/doctor/appointment-card'
import { AlertCircle, Calendar } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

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

interface PatientProfileResult {
  profile: PatientProfileData | null
  errorMessage?: string
}

export default async function DoctorAppointmentsPage() {
  const session = await getSession()
  if (!session?.user?.id) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-6">
        <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="size-5 shrink-0" />
          <span>Please login to view your appointments.</span>
        </div>
      </div>
    )
  }

  const doctorId = session.user.id
  let appointments: AppointmentItem[] = []
  let errorMessage = ""

  try {
    const result = await getDoctorAppointment(doctorId)
    appointments = Array.isArray(result) ? result : (result as { data?: AppointmentItem[] })?.data ?? []
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Failed to load appointments."
  }

  // Only show appointments where paymentStatus is 'paid'
  const paidAppointments = appointments.filter(
    (a) => a.paymentStatus?.trim().toLowerCase() === "paid"
  )

  const sortedAppointments = [...paidAppointments].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
  const patientIds = [...new Set(sortedAppointments.map((appointment) => appointment.patientId))]
  const [doctorProfile, patientProfileResults] = await Promise.all([
    getDoctorProfile(),
    Promise.all(
      patientIds.map(async (patientId) => {
        try {
          return {
            patientId,
            profile: await getPatientProfile(patientId),
          }
        } catch (error) {
          console.error("Failed to load appointment patient profile:", error)
          return {
            patientId,
            profile: null,
            errorMessage: "Patient profile details could not be loaded.",
          }
        }
      })
    ),
  ])
  const doctorPrescriptionProfile = doctorProfile
    ? {
        name: doctorProfile.name,
        degrees: doctorProfile.degrees,
        speciality: doctorProfile.speciality,
        bmdcRegistration: doctorProfile.bmdcRegistration,
      }
    : null
  const patientProfiles: Record<string, PatientProfileResult> = {}
  for (const result of patientProfileResults) {
    patientProfiles[result.patientId] = {
      profile: result.profile,
      errorMessage: result.errorMessage,
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-6">
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
          My Appointments (Paid)
        </h1>
        <p className="mt-1.5 text-sm text-body">
          Appointments where payment status is paid. You can update appointment status below.
        </p>
      </div>

      {errorMessage ? (
        <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="size-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      ) : sortedAppointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-surface p-12 text-center shadow-xs">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand shadow-avatar mb-4">
            <Calendar className="size-6" />
          </div>
          <h3 className="font-heading text-lg font-bold text-heading">No paid appointments found</h3>
          <p className="mt-1 max-w-sm text-sm text-body">
            You have no appointments with payment status paid yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sortedAppointments.map((appt) => (
            <DoctorAppointmentCard
              key={appt._id}
              appointment={appt}
              doctorProfile={doctorPrescriptionProfile}
              patientProfile={patientProfiles[appt.patientId]?.profile ?? null}
              patientProfileError={patientProfiles[appt.patientId]?.errorMessage}
            />
          ))}
        </div>
      )}
    </div>
  )
}
