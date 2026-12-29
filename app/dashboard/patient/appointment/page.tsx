import Link from 'next/link';
import { patientAppoinment } from '@/lib/api/actions/patient/appointment';
import { getSession } from '@/lib/api/token';
import type { PendingBookingPayload } from '@/type/public/pendingorder';
import { Calendar, Clock, MapPin, Building2, Stethoscope, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import PatientAppointmentJoinButton from '@/components/dashboard/patient-appointment-join-button';
import PatientAppointmentCancelButton from '@/components/dashboard/patient-appointment-cancel-button';
import { getPublicDoctorSettings } from '@/lib/api/public/doctorDetails';

function formatMoney(amount: number | undefined) {
    return new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
    }).format(Number.isFinite(amount) ? amount ?? 0 : 0);
}

export default async function PatientAppointment() {
    const session = await getSession();
    if (!session?.user?.id) {
        throw new Error("User not authenticated");
    }

    const patientId = session.user.id;
    let appointments: PendingBookingPayload[] = [];
    let error = "";

    try {
        const result = await patientAppoinment(patientId) as
          | PendingBookingPayload[]
          | { data?: PendingBookingPayload[] };
        appointments = Array.isArray(result)
          ? result
          : result?.data ?? [];
          console.log(result)
    } catch (err) {
        error = err instanceof Error ? err.message : "Failed to load appointments.";
    }

    const paidDoctorIds = [
        ...new Set(
            appointments
                .filter((appt) => appt.paymentStatus?.trim().toLowerCase() === "paid")
                .map((appt) => appt.doctorId)
                .filter(Boolean)
        ),
    ];
    const joinBufferEntries = await Promise.all(
        paidDoctorIds.map(async (doctorId) => {
            const settings = await getPublicDoctorSettings(doctorId);
            return [
                doctorId,
                typeof settings?.bufferBeforeMinutes === "number"
                    ? settings.bufferBeforeMinutes
                    : null,
            ] as const;
        })
    );
    const joinBufferByDoctor = new Map(joinBufferEntries);

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-8">
                <h1 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                    My Appointments
                </h1>
                <p className="mt-1.5 text-sm text-body">
                    Manage and review all your scheduled medical appointments and consultations.
                </p>
            </div>

            {error ? (
                <div className="rounded-2xl border border-danger-border bg-danger-soft p-4 text-sm text-danger flex items-center gap-2">
                    <AlertCircle className="size-5 shrink-0" />
                    <span>{error}</span>
                </div>
            ) : appointments.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-surface p-12 text-center shadow-xs">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand shadow-avatar mb-4">
                        <Calendar className="size-6" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-heading">No appointments booked</h3>
                    <p className="mt-1 max-w-sm text-sm text-body">
                        You haven&apos;t scheduled any appointments yet. Browse our verified doctors and book your visit today.
                    </p>
                    <Link
                        href="/doctors"
                        className="mt-5 inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-primary transition-all hover:bg-primary/90"
                    >
                        Find Doctors & Book
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {appointments.map((appt, idx) => {
                        const paymentStatus = appt.paymentStatus?.trim() ?? "";
                        const isPaymentPending = paymentStatus.toLowerCase() === "pending";
                        const isPaymentPaid = paymentStatus.toLowerCase() === "paid";
                        const isAppointmentPending = appt.status?.trim().toLowerCase() === "pending";
                        const statusColor =
                            appt.status === "approved" || appt.status === "completed"
                                ? "bg-success-soft text-success border-success-border"
                                : appt.status === "cancelled"
                                ? "bg-danger-soft text-danger border-danger-border"
                                : appt.status === "paid"
                                ? "bg-warning-soft text-warning border-warning-border"
                                : appt.status === "reschedule"
                                ? "bg-brand-soft text-brand border-brand-border"
                                : "bg-surface-subtle text-heading border-border";

                        return (
                            <div
                                key={appt._id ?? idx}
                                className="group flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-xs transition-all hover:border-brand/40 hover:shadow-md"
                            >
                                <div className="space-y-4">
                                    {/* Header: Visit Type & Status */}
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1 rounded-full bg-surface-subtle px-3 py-1 text-xs font-semibold text-heading uppercase tracking-wider">
                                            <Stethoscope className="size-3.5 text-brand" />
                                            {appt.visitType?.replace("_", " ") || "Consultation"}
                                        </span>
                                        <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold capitalize ${statusColor}`}>
                                            <CheckCircle2 className="size-3.5" />
                                            {appt.status || "Pending"}
                                        </span>
                                    </div>

                                    {/* Date & Time */}
                                    <div className="grid grid-cols-2 gap-3 rounded-2xl bg-surface-subtle/50 p-3 text-xs">
                                        <div className="flex items-center gap-2 text-body">
                                            <Calendar className="size-4 text-brand shrink-0" />
                                            <span className="font-semibold text-heading">{appt.date || "N/A"}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-body">
                                            <Clock className="size-4 text-brand shrink-0" />
                                            <span className="font-semibold text-heading">
                                                {appt.slot} {appt.endTime ? `- ${appt.endTime}` : ""}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Location / Chamber / Hospital */}
                                    {(appt.hospitalName || appt.chamber || appt.hospitalLocation) && (
                                        <div className="space-y-1.5 text-xs text-body">
                                            {appt.hospitalName && (
                                                <div className="flex items-center gap-2">
                                                    <Building2 className="size-4 text-caption shrink-0" />
                                                    <span className="font-medium text-heading truncate">{appt.hospitalName}</span>
                                                </div>
                                            )}
                                            {appt.chamber && (
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-caption shrink-0">Chamber:</span>
                                                    <span className="truncate">{appt.chamber}</span>
                                                </div>
                                            )}
                                            {appt.hospitalLocation && (
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="size-4 text-caption shrink-0" />
                                                    <span className="truncate">{appt.hospitalLocation}</span>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Reason / Notes */}
                                    {appt.reason && (
                                        <div className="rounded-xl border border-border bg-surface p-3 text-xs text-body">
                                            <div className="flex items-center gap-1.5 font-semibold text-heading mb-1">
                                                <FileText className="size-3.5 text-brand" />
                                                <span>Reason for visit:</span>
                                            </div>
                                            <p className="line-clamp-2 text-caption">{appt.reason}</p>
                                        </div>
                                    )}
                                </div>

                                {/* Footer / Fees */}
                                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-4 text-xs">
                                    <span className="font-semibold capitalize text-heading">
                                        {appt.paymentMethod?.trim() || "—"}
                                    </span>
                                    <span className="text-caption">
                                        Payment:{" "}
                                        <span className="font-semibold capitalize text-heading">
                                            {paymentStatus || "Unknown"}
                                        </span>
                                    </span>
                                    <span className="font-medium text-caption">
                                        Total Amount:{" "}
                                        <span className="font-heading text-base font-bold text-heading">
                                            {formatMoney(appt.totalAmount ?? appt.consultationFee)}
                                        </span>
                                    </span>
                                    <div className="ml-auto flex items-center gap-2">
                                        {isAppointmentPending && appt._id ? (
                                            <PatientAppointmentCancelButton
                                                appointmentId={appt._id}
                                            />
                                        ) : null}
                                        {isPaymentPending && appt._id ? (
                                            <Link
                                                href={`/payment?orderId=${encodeURIComponent(appt._id)}`}
                                                className="inline-flex items-center justify-center rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-on-primary transition-opacity hover:opacity-90"
                                            >
                                                Pay
                                            </Link>
                                        ) : null}
                                        {isPaymentPaid ? (
                                            <PatientAppointmentJoinButton
                                                appointmentDate={appt.date}
                                                appointmentTime={appt.slot}
                                                appointmentEndTime={appt.endTime}
                                                visitType={appt.visitType}
                                                bufferBeforeMinutes={
                                                    joinBufferByDoctor.get(appt.doctorId) ?? null
                                                }
                                            />
                                        ) : null}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
