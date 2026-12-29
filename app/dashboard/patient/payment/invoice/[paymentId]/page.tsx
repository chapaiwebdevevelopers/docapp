import Link from "next/link"
import { Fragment } from "react"
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CreditCard,
  FileText,
  Stethoscope,
  UserRound,
} from "lucide-react"
import { getSession } from "@/lib/api/token"
// import { getPatientPaymentInvoice } from "@/lib/api/actions/public/patientpayment"
import type { PaymentInvoice } from "@/type/payment"
import PrintButton from "@/components/dashboard/patient/print-button"
import { getPatientPaymentInvoice } from "@/lib/api/actions/patient/invoice"

function formatAmount(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)}`
}

function formatDate(value: string | null) {
  if (!value) return "Not available"

  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return value

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date)
}

function formatTime(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value)
  if (!match) return value || "Not scheduled"

  const hours = Number(match[1])
  const minutes = match[2]
  const suffix = hours >= 12 ? "PM" : "AM"
  const twelveHour = hours % 12 || 12
  return `${twelveHour}:${minutes} ${suffix}`
}

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

type InvoiceDetail = { label: string; value: string }
type InvoiceDetailRow = [InvoiceDetail] | [InvoiceDetail, InvoiceDetail]

function InvoiceDetailsTable({ rows }: { rows: InvoiceDetailRow[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <table className="invoice-detail-table w-full table-fixed border-collapse text-left">
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr
              key={row.map((detail) => detail.label).join("-")}
              className="invoice-detail-row"
            >
              <th
                scope="row"
                className="w-[20%] bg-slate-50 px-3 py-2.5 text-[10px] font-bold uppercase tracking-wide text-slate-500 align-top"
              >
                {row[0].label}
              </th>
              <td
                colSpan={row[1] ? 1 : 3}
                className={`${row[1] ? "w-[30%]" : ""} break-words px-3 py-2.5 text-xs font-semibold text-slate-900 align-top`}
              >
                {row[0].value || "Not provided"}
              </td>
              {row[1] ? (
                <Fragment key={row[1].label}>
                  <th
                    scope="row"
                    className="w-[20%] bg-slate-50 px-3 py-2.5 text-[10px] font-bold uppercase tracking-wide text-slate-500 align-top"
                  >
                    {row[1].label}
                  </th>
                  <td className="w-[30%] break-words px-3 py-2.5 text-xs font-semibold text-slate-900 align-top">
                    {row[1].value || "Not provided"}
                  </td>
                </Fragment>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default async function PatientPaymentInvoicePage({
  params,
}: {
  params: Promise<{ paymentId: string }>
}) {
  const session = await getSession()
  if (!session) {
    return (
      <div className="p-8 text-center">
        Please log in to view this invoice.
      </div>
    )
  }

  const { paymentId } = await params
  const invoice: PaymentInvoice = await getPatientPaymentInvoice(
    paymentId,
    session.user.id
  )
  const lineItems = [
    {
      label: "Doctor Consultation Fee",
      amount: invoice.charges.consultationFee,
    },
    { label: "Platform Fee", amount: invoice.charges.platformFee },
    { label: "Service Charge", amount: invoice.charges.serviceCharge },
  ]
  const isPaid = invoice.payment.status.toLowerCase() === "paid"

  return (
    <>
      <style>{`
        .patient-invoice {
          box-sizing: border-box;
          width: min(100%, 210mm);
          min-height: 297mm;
          margin-inline: auto;
        }
        @media print {
          @page { size: A4 portrait; margin: 7mm; }
          body * { visibility: hidden !important; }
          .patient-invoice, .patient-invoice * { visibility: visible !important; }
          .patient-invoice {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 117.65% !important;
            max-width: none !important;
            min-height: 0 !important;
            margin: 0 !important;
            border: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            zoom: 0.85;
          }
          .invoice-content {
            padding: 0 !important;
            font-size: 10pt !important;
            line-height: 1.15 !important;
          }
          .invoice-header {
            gap: 3mm !important;
            padding-bottom: 3mm !important;
          }
          .invoice-metadata {
            margin-top: 3mm !important;
          }
          .invoice-metadata > div,
          .invoice-card,
          .invoice-appointment,
          .invoice-payment {
            padding: 3mm !important;
          }
          .invoice-parties {
            gap: 3mm !important;
            margin-top: 3mm !important;
          }
          .invoice-card h3 {
            margin-top: 2mm !important;
          }
          .invoice-appointment {
            margin-top: 3mm !important;
          }
          .invoice-appointment-header,
          .invoice-order-header,
          .invoice-payment-header {
            margin-bottom: 2mm !important;
          }
          .invoice-order,
          .invoice-payment {
            margin-top: 3mm !important;
          }
          .invoice-order-summary {
            gap: 2mm !important;
            padding: 3mm !important;
          }
          .invoice-terms {
            gap: 4mm !important;
            margin-top: 3mm !important;
            padding-top: 3mm !important;
          }
          .invoice-footer {
            margin-top: 3mm !important;
            padding-top: 3mm !important;
          }
          .invoice-detail-table th,
          .invoice-detail-table td {
            padding: 1.5mm 2mm !important;
            font-size: 7.5pt !important;
            line-height: 1.1 !important;
          }
          .invoice-detail-row {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          .invoice-order table th,
          .invoice-order table td {
            padding: 1.5mm 3mm !important;
          }
          .invoice-print-controls { display: none !important; }
        }
        @media screen and (max-width: 639px) {
          .invoice-detail-row {
            display: grid;
            grid-template-columns: minmax(5.5rem, 0.8fr) minmax(0, 1.2fr);
          }
          .invoice-detail-row > th,
          .invoice-detail-row > td {
            width: auto !important;
            min-width: 0;
          }
        }
      `}</style>
      <main className="mx-auto w-full max-w-[230mm] px-4 py-6 sm:px-6 sm:py-10">
        <div className="invoice-print-controls mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/dashboard/patient/payment"
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-heading transition-colors hover:border-brand-border hover:bg-brand-soft/50"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Payment history
          </Link>
          <div className="flex flex-col gap-2 sm:items-end">
            <PrintButton />
            <p className="text-xs text-caption">
              Print or choose “Save as PDF” in the print dialog.
            </p>
          </div>
        </div>

        <article className="patient-invoice overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-xl shadow-slate-900/5">
          <div className="h-2 bg-brand-gradient" />
          <div className="invoice-content p-5 sm:p-8 lg:p-10">
            <header className="invoice-header flex flex-wrap items-center justify-between gap-5 border-b border-slate-200 pb-7">
              <div className="flex items-center gap-4">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-gradient text-on-primary shadow-primary">
                  <FileText aria-hidden="true" className="size-7" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                    Doctor Consultation
                  </p>
                  <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                    Invoice
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Payment receipt and appointment details
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold uppercase tracking-wide ${
                  isPaid
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-amber-200 bg-amber-50 text-amber-800"
                }`}
              >
                <BadgeCheck aria-hidden="true" className="size-4" />
                {isPaid ? "Paid Invoice" : formatLabel(invoice.payment.status)}
              </span>
            </header>

            <div className="invoice-metadata mt-6">
              <InvoiceDetailsTable
                rows={[
                  [
                    {
                      label: "Invoice Number",
                      value: invoice.invoiceNumber,
                    },
                    {
                      label: "Invoice Date",
                      value: formatDate(invoice.invoiceDate),
                    },
                  ],
                  [
                    { label: "Order Number", value: invoice.orderNumber },
                    {
                      label: "Payment Date",
                      value: formatDate(invoice.paymentDate),
                    },
                  ],
                ]}
              />
            </div>

            <div className="invoice-parties mt-6 grid gap-5 lg:grid-cols-2">
              <section className="invoice-card rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <UserRound aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <h2 className="font-bold text-slate-900">
                      Patient Information
                    </h2>
                    <p className="text-xs text-slate-500">
                      Billed to
                    </p>
                  </div>
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-950">
                  {invoice.patient.name}
                </h3>
                <div className="mt-4">
                  <InvoiceDetailsTable
                    rows={[
                      [
                        { label: "Patient ID", value: invoice.patient.id },
                        { label: "Phone", value: invoice.patient.phone },
                      ],
                      [
                        { label: "Email", value: invoice.patient.email },
                        {
                          label: "Gender",
                          value: formatLabel(invoice.patient.gender),
                        },
                      ],
                      [{ label: "Address", value: invoice.patient.address }],
                    ]}
                  />
                </div>
              </section>

              <section className="invoice-card rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Stethoscope aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <h2 className="font-bold text-slate-900">
                      Doctor Information
                    </h2>
                    <p className="text-xs text-slate-500">
                      Care provider
                    </p>
                  </div>
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-950">
                  Dr. {invoice.doctor.name}
                </h3>
                <div className="mt-4">
                  <InvoiceDetailsTable
                    rows={[
                      [
                        {
                          label: "Credentials",
                          value: invoice.doctor.credentials,
                        },
                        {
                          label: "Specialty",
                          value: invoice.doctor.specialty,
                        },
                      ],
                      [{ label: "Doctor ID", value: invoice.doctor.id }],
                    ]}
                  />
                </div>
              </section>
            </div>

            <section className="invoice-appointment mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
              <div className="invoice-appointment-header mb-5 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white text-brand shadow-sm">
                  <CalendarDays aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">
                    Appointment Information
                  </h2>
                  <p className="text-xs text-slate-500">
                    Visit and location details
                  </p>
                </div>
              </div>
              <InvoiceDetailsTable
                rows={[
                  [
                    {
                      label: "Appointment ID",
                      value: invoice.appointment.id,
                    },
                    {
                      label: "Appointment Date",
                      value: formatDate(invoice.appointment.date),
                    },
                  ],
                  [
                    {
                      label: "Time Slot",
                      value: `${formatTime(invoice.appointment.slot)}${
                        invoice.appointment.endTime
                          ? ` – ${formatTime(invoice.appointment.endTime)}`
                          : ""
                      }`,
                    },
                    {
                      label: "Visit Type",
                      value: formatLabel(invoice.appointment.visitType),
                    },
                  ],
                  [
                    {
                      label: "Hospital",
                      value: invoice.appointment.hospital,
                    },
                    { label: "Room", value: invoice.appointment.room },
                  ],
                  [
                    {
                      label: "Location",
                      value: invoice.appointment.location || "Not provided",
                    },
                  ],
                ]}
              />
            </section>

            <section className="invoice-order mt-8">
              <div className="invoice-order-header mb-4 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <CreditCard aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">Order Information</h2>
                  <p className="text-xs text-slate-500">
                    Itemized consultation charges
                  </p>
                </div>
              </div>
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-3.5 font-semibold">
                          Description
                        </th>
                        <th className="px-4 py-3.5 text-right font-semibold">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {lineItems.map((item) => (
                        <tr key={item.label}>
                          <td className="px-4 py-3.5 text-slate-700">
                            {item.label}
                          </td>
                          <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-900">
                            {formatAmount(item.amount)}
                          </td>
                        </tr>
                      ))}
                      <tr>
                        <td className="px-4 py-3.5 text-slate-700">Discount</td>
                        <td className="px-4 py-3.5 text-right font-medium tabular-nums text-emerald-700">
                          −{formatAmount(invoice.charges.discount)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="invoice-order-summary rounded-2xl border border-brand-border bg-brand-soft/50 p-5">
                  <InvoiceDetailsTable
                    rows={[
                      [
                        {
                          label: "Total Payable",
                          value: formatAmount(invoice.charges.totalAmount),
                        },
                      ],
                      [
                        {
                          label: "Amount Paid",
                          value: formatAmount(invoice.charges.amountPaid),
                        },
                      ],
                      [
                        {
                          label: "Due Amount",
                          value: `${formatAmount(invoice.charges.dueAmount)} · ${
                            invoice.charges.dueAmount === 0 ? "Settled" : "Due"
                          }`,
                        },
                      ],
                    ]}
                  />
                </div>
              </div>
            </section>

            <section className="invoice-payment mt-8 rounded-2xl border border-slate-200 p-5 sm:p-6">
              <div className="invoice-payment-header mb-5 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <CreditCard aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">
                    Payment Information
                  </h2>
                  <p className="text-xs text-slate-500">
                    Transaction record
                  </p>
                </div>
              </div>
              <InvoiceDetailsTable
                rows={[
                  [
                    {
                      label: "Payment Method",
                      value: formatLabel(invoice.payment.method),
                    },
                    {
                      label: "Payment Status",
                      value: formatLabel(invoice.payment.status),
                    },
                  ],
                  [
                    {
                      label: "Payment Intent ID",
                      value:
                        invoice.payment.paymentIntentId ?? "Not available",
                    },
                    {
                      label: "Transaction ID",
                      value: invoice.payment.transactionId,
                    },
                  ],
                  [
                    {
                      label: "Payment Date",
                      value: formatDate(invoice.paymentDate),
                    },
                    {
                      label: "Currency",
                      value: invoice.payment.currency,
                    },
                  ],
                ]}
              />
            </section>

            <section className="invoice-terms mt-8 grid gap-8 border-t border-slate-200 pt-7 sm:grid-cols-2">
              <div>
                <h2 className="font-bold text-slate-900">
                  Terms &amp; Conditions
                </h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
                  <li>Please bring this invoice during your appointment.</li>
                  <li>Appointment rescheduling is subject to availability.</li>
                  <li>Refunds are subject to hospital policy.</li>
                </ul>
              </div>
              <div className="flex flex-col items-end justify-end text-right">
                <div className="mb-2 h-10 w-48 border-b border-slate-400" />
                <p className="font-semibold text-slate-900">
                  Authorized Signature
                </p>
                <p className="text-sm text-slate-600">Hospital Authority</p>
              </div>
            </section>

            <footer className="invoice-footer mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
              <p className="text-xs text-slate-500">
                Computer-generated receipt; no signature is required.
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.15em] text-emerald-800">
                <BadgeCheck aria-hidden="true" className="size-3.5" />
                {isPaid ? "Paid Invoice" : formatLabel(invoice.payment.status)}
              </span>
            </footer>
          </div>
        </article>
      </main>
    </>
  )
}
