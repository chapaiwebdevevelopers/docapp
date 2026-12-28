import type { Metadata } from "next"
import Link from "next/link"

import { APPOINTMENT_STATUS, APPOINTMENT_STATUSES } from "@/const/appointment"
import {
  DEFAULT_ONLINE_MEETING_APP,
  DEFAULT_PLATFORM_FEE,
} from "@/const/payment"
import type { AppointmentStatus } from "@/type/appointment"
import type {
  PaymentCheckoutSummary,
  PaymentVisitType,
} from "@/type/payment"
import PaymentCheckout from "@/components/payment/payment-checkout"
import { getPublicDoctorById } from "@/lib/api/public/doctorDetails"
import { patientAppoinment } from "@/lib/api/actions/patient/appointment"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Payment | CuraCloud",
  description: "Complete your appointment payment securely with Stripe.",
}

type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  const orderId = Array.isArray(params.orderId)
    ? params.orderId[0]
    : params.orderId;

  const data = await patientAppoinment(undefined,orderId);
  console.log(data);

  return (
    <div>Payment Page</div>
  )
}
