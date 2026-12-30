import React from 'react';
import DashboardPageHeader from '@/components/dashboard/shared/dashboard-page-header';
import { getPaymentInfo } from '@/lib/api/actions/public/getPatdocPayment';
import { getSession } from '@/lib/api/token';
import { buttonVariants } from '@/components/ui/button';
import { FileDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaymentInfo {
    _id: string;
    date: string;
    doctorName: string;
    specialty: string;
    amount?: number | null;
    status: string;
    orderId: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown) {
    return typeof value === "string" ? value : undefined;
}

function normalizePayment(value: unknown): PaymentInfo | null {
    if (!isRecord(value)) return null;

    const doctor = isRecord(value.doctor) ? value.doctor : undefined;
    const payment = isRecord(value.payment) ? value.payment : undefined;
    const charges = isRecord(value.charges) ? value.charges : undefined;
    const id = readString(value._id) ?? readString(value.id);
    if (!id) return null;

    const rawAmount =
        value.amount ??
        value.totalAmount ??
        charges?.totalAmount ??
        charges?.amountPaid;
    const parsedAmount =
        typeof rawAmount === "number"
            ? rawAmount
            : typeof rawAmount === "string"
              ? Number(rawAmount)
              : NaN;

    return {
        _id: id,
        date:
            readString(value.date) ??
            readString(value.invoiceDate) ??
            readString(value.paymentDate) ??
            "",
        doctorName:
            readString(value.doctorName) ??
            readString(doctor?.name) ??
            "N/A",
        specialty:
            readString(value.specialty) ??
            readString(doctor?.specialty) ??
            readString(doctor?.speciality) ??
            "N/A",
        amount: Number.isFinite(parsedAmount) ? parsedAmount : null,
        status:
            readString(value.status) ??
            readString(value.paymentStatus) ??
            readString(payment?.status) ??
            "Unknown",
        orderId:
            readString(value.orderId) ??
            readString(value.orderNumber) ??
            readString(value.bookingId) ??
            id,
    };
}

function extractPayments(result: unknown): PaymentInfo[] {
    const rows = Array.isArray(result)
        ? result
        : isRecord(result) && Array.isArray(result.data)
          ? result.data
          : [];

    return rows
        .map(normalizePayment)
        .filter((payment): payment is PaymentInfo => payment !== null);
}

function formatAmount(amount: number | null | undefined) {
    if (typeof amount !== "number" || !Number.isFinite(amount)) {
        return "Unavailable";
    }

    return new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
    }).format(amount);
}

const PatientPaymentDashboard = async () => {
    const session = await getSession();
    if (!session) {
        return <div className="p-8 text-center">Please login to view your payments.</div>;
    }

    const paymentResult = await getPaymentInfo(session.user.id);
    const paymentsInfo = extractPayments(paymentResult);
    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-6">
            <DashboardPageHeader 
                title="Payment History"
                description="View your consultation invoices and payment records."
            />

            <div className="rounded-2xl border border-border bg-surface shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-table-head text-heading font-semibold border-b border-border">
                            <tr>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Doctor</th>
                                <th className="px-6 py-4">Specialty</th>
                                <th className="px-6 py-4">Amount (BDT)</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-body">
                            {paymentsInfo?.length > 0 ? paymentsInfo.map((payment) => (
                                <tr key={payment._id} className="hover:bg-muted/50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-heading">{payment.date}</td>
                                    <td className="px-6 py-4">Dr. {payment.doctorName}</td>
                                    <td className="px-6 py-4">{payment.specialty}</td>
                                    <td className="px-6 py-4 font-semibold text-heading">{formatAmount(payment.amount)}</td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success capitalize">
                                            {payment.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <a
                                            href={`/dashboard/patient/payment/invoice/${payment._id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}
                                        >
                                            <FileDown className="size-4" /> Invoice
                                        </a>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-body">No payment records found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PatientPaymentDashboard;
