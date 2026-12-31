import { getAllPaymentInfo } from '@/lib/api/actions/admin/getAllPayment';
import { getAuth } from '@/lib/auth';
import { headers } from 'next/headers';
import PaymentsTable from '@/components/dashboard/admin/payments-table';
import { actionMethod } from '@/lib/api/actionmethod';
import type { AdminPaymentRow } from '@/type/admin-payment';

interface ApiBooking {
    _id?: string;
    orderId?: string;
    doctorId?: string;
    patientId?: string;
    date?: string;
    slot?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string | undefined {
    return typeof value === 'string' ? value : undefined;
}

function unwrapArray(value: unknown, keys: string[]): unknown[] {
    if (Array.isArray(value)) return value;
    if (isRecord(value)) {
        for (const key of keys) {
            if (Array.isArray(value[key])) return value[key];
        }
    }
    return [];
}

function normalizePayment(value: unknown): AdminPaymentRow | null {
    if (!isRecord(value)) return null;

    const patient = isRecord(value.patient) ? value.patient : undefined;
    const doctor = isRecord(value.doctor) ? value.doctor : undefined;
    const appointment = isRecord(value.appointment) ? value.appointment : undefined;
    const payment = isRecord(value.payment) ? value.payment : undefined;

    return {
        _id: stringValue(value._id),
        id: stringValue(value.id),
        orderId: stringValue(value.orderId),
        orderNumber: stringValue(value.orderNumber),
        bookingId: stringValue(value.bookingId),
        appointmentId: stringValue(value.appointmentId),
        patientId: stringValue(value.patientId) ?? stringValue(patient?.id),
        patientName: stringValue(value.patientName) ?? stringValue(patient?.name),
        doctorId: stringValue(value.doctorId) ?? stringValue(doctor?.id),
        doctorName: stringValue(value.doctorName) ?? stringValue(doctor?.name),
        date: stringValue(value.date),
        invoiceDate: stringValue(value.invoiceDate),
        slot: stringValue(value.slot),
        status: stringValue(value.status),
        paymentStatus: stringValue(value.paymentStatus),
        paymentMethod: stringValue(value.paymentMethod),
        patient: patient
            ? {
                  id: stringValue(patient.id),
                  name: stringValue(patient.name),
              }
            : undefined,
        doctor: doctor
            ? {
                  id: stringValue(doctor.id),
                  name: stringValue(doctor.name),
              }
            : undefined,
        appointment: appointment
            ? {
                  id: stringValue(appointment.id),
                  date: stringValue(appointment.date),
                  slot: stringValue(appointment.slot),
              }
            : undefined,
        payment: payment
            ? {
                  status: stringValue(payment.status),
                  method: stringValue(payment.method),
              }
            : undefined,
    };
}

function normalizeBooking(value: unknown): ApiBooking | null {
    if (!isRecord(value)) return null;
    return {
        _id: stringValue(value._id),
        orderId: stringValue(value.orderId),
        doctorId: stringValue(value.doctorId),
        patientId: stringValue(value.patientId),
        date: stringValue(value.date),
        slot: stringValue(value.slot),
    };
}

const AdminPaymentPage = async () => {
    const session = await getAuth().api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== 'admin') {
        return (
            <div className="mx-auto max-w-7xl px-4 py-16 text-center">
                <h2 className="text-2xl font-bold text-slate-900">Access Denied</h2>
                <p className="mt-2 text-slate-600">Admins only.</p>
            </div>
        );
    }

    const [paymentResult, usersResult] = await Promise.all([
        getAllPaymentInfo(session.user.id),
        actionMethod("GET", "/users"),
    ]);

    const payments = unwrapArray(paymentResult, ["data", "payments", "result"])
        .map(normalizePayment)
        .filter((payment): payment is AdminPaymentRow => payment !== null);
    const users = unwrapArray(usersResult, ["data", "users", "result"])
        .filter(isRecord)
        .map((user) => ({
            id: stringValue(user._id) ?? stringValue(user.id),
            name: stringValue(user.name),
        }))
        .filter((user): user is { id: string; name: string } => Boolean(user.id && user.name));
    const userNames = new Map(users.map((user) => [user.id, user.name]));

    const bookingLookups = new Map<string, { key: "doctorId" | "patientId"; id: string }>();
    for (const payment of payments) {
        const doctorId = payment.doctorId ?? payment.doctor?.id;
        const patientId = payment.patientId ?? payment.patient?.id;
        const lookup = doctorId
            ? { key: "doctorId" as const, id: doctorId }
            : patientId
              ? { key: "patientId" as const, id: patientId }
              : null;
        if (lookup) bookingLookups.set(`${lookup.key}:${lookup.id}`, lookup);
    }

    const bookingResults = await Promise.all(
        [...bookingLookups.values()].map(({ key, id }) =>
            actionMethod(
                "GET",
                `/booking?${key}=${encodeURIComponent(id)}`
            )
        )
    );
    const bookings = bookingResults
        .flatMap((response) => unwrapArray(response, ["data", "bookings", "result"]))
        .map(normalizeBooking)
        .filter((booking): booking is ApiBooking => booking !== null);

    const allPayments = payments.map((payment) => {
        const bookingIds = [
            payment.bookingId,
            payment.appointmentId,
            payment.orderId,
            payment.orderNumber,
            payment.appointment?.id,
        ].filter((value): value is string => Boolean(value));
        const booking =
            bookings.find(
                (item) =>
                    (item._id && bookingIds.includes(item._id)) ||
                    (item.orderId && bookingIds.includes(item.orderId))
            ) ??
            bookings.find(
                (item) =>
                    item.patientId === (payment.patientId ?? payment.patient?.id) &&
                    item.doctorId === (payment.doctorId ?? payment.doctor?.id)
            );
        const patientId = payment.patientId ?? payment.patient?.id ?? booking?.patientId;
        const doctorId = payment.doctorId ?? payment.doctor?.id ?? booking?.doctorId;
        const patientName =
            payment.patientName ?? payment.patient?.name ??
            (patientId ? userNames.get(patientId) : undefined);
        const doctorName =
            payment.doctorName ?? payment.doctor?.name ??
            (doctorId ? userNames.get(doctorId) : undefined);
        const date = booking?.date ?? payment.appointment?.date ?? payment.date ?? payment.invoiceDate;
        const slot = booking?.slot ?? payment.appointment?.slot ?? payment.slot;

        return {
            ...payment,
            patientId,
            patientName,
            doctorId,
            doctorName,
            date,
            slot,
            patient: { ...payment.patient, id: patientId, name: patientName },
            doctor: { ...payment.doctor, id: doctorId, name: doctorName },
            appointment: { ...payment.appointment, id: booking?._id ?? payment.appointment?.id, date, slot },
        };
    });

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Admin Payment Portal
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    Review and manage all platform payment transactions.
                </p>
            </div>

            <PaymentsTable payments={allPayments} />
        </div>
    );
};

export default AdminPaymentPage;
