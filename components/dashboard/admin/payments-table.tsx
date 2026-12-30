"use client"

import React, { useState } from "react"
import { CheckCircle2, Clock, XCircle } from "lucide-react"
import type { AdminPaymentRow } from "@/type/admin-payment"

interface PaymentsTableProps {
  payments: AdminPaymentRow[]
}

export default function PaymentsTable({ payments: initialPayments }: PaymentsTableProps) {
  const [selectedPayment, setSelectedPayment] = useState<AdminPaymentRow | null>(null)

  const handleView = (payment: AdminPaymentRow) => {
    setSelectedPayment(payment)
  }

  const getStatusBadge = (status?: string) => {
    const s = status?.toLowerCase() || ""
    if (s === "paid" || s === "completed" || s === "succeeded") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700 uppercase">
          <CheckCircle2 className="size-3" /> Paid
        </span>
      )
    }
    if (s === "pending") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700 uppercase">
          <Clock className="size-3" /> Pending
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-700 uppercase">
        <XCircle className="size-3" /> {status || "Failed"}
      </span>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-xs border-collapse">
        <thead className="bg-slate-50 text-slate-700 font-semibold uppercase tracking-wider border-b border-slate-200">
          <tr>
            <th className="p-4">Patient</th>
            <th className="p-4">Doctor</th>
            <th className="p-4">Order ID</th>
            <th className="p-4">Date & Slot</th>
            <th className="p-4">Status & Method</th>
            <th className="p-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-800">
          {initialPayments.length === 0 ? (
            <tr>
              <td colSpan={6} className="p-8 text-center text-slate-500">No payment records found.</td>
            </tr>
          ) : (
            initialPayments.map((p, idx) => {
              const patientId = p.patientId || p.patient?.id || "—"
              const doctorId = p.doctorId || p.doctor?.id || "—"
              const orderId = p.orderNumber || p.bookingId || p._id || "—"
              const patientName = p.patient?.name || p.patientName || "N/A"
              const doctorName = p.doctor?.name || p.doctorName || "N/A"
              const apptDate = p.appointment?.date || p.date || p.invoiceDate || "—"
              const apptSlot = p.appointment?.slot || p.slot || ""
              const status = p.payment?.status || p.paymentStatus || p.status || "Unknown"
              const method = p.payment?.method || p.paymentMethod || "—"

              return (
                <tr key={p._id || p.id || idx} className="hover:bg-slate-50/50 transition">
                  <td className="p-4">
                    <div className="font-bold text-slate-900">{patientName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">ID: {patientId}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-bold text-slate-900">{doctorName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">ID: {doctorId}</div>
                  </td>
                  <td className="p-4 font-mono text-[10px] text-slate-500">{orderId}</td>
                  <td className="p-4">
                    <div className="font-medium">{apptDate}</div>
                    <div className="text-[10px] text-slate-500">{apptSlot}</div>
                  </td>
                  <td className="p-4">
                    <div className="mb-1">{getStatusBadge(status)}</div>
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">{method}</div>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleView(p)}
                      className="px-3 py-1.5 text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg transition"
                    >
                      View
                    </button>
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
