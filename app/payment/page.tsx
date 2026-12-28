import type { Metadata } from "next"

import StripePaymentForm from "@/components/payment/stripe-payment-form"
import { getPublicDoctorById } from "@/lib/api/public/doctorDetails"
import { patientAppoinment } from "@/lib/api/actions/patient/appointment"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Payment | CuraCloud",
  description: "Complete your appointment payment securely with Stripe.",
}

type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const params = await searchParams

  const orderId = Array.isArray(params.orderId)
    ? params.orderId[0]
    : params.orderId

  // No order id in the URL -> nothing to pay for
  if (!orderId) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-4">
          <h1 className="font-heading text-2xl font-bold text-heading">
            You order didn't create.
          </h1>
          <p className="text-sm text-body">Please try again to book.</p>
        </div>
      </div>
    )
  }

  const response = await patientAppoinment(undefined, orderId)
  const data = Array.isArray(response) ? response[0] : response
  console.log("payment data:", data)

  // No data found -> booking was not created
  if (!data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-4">
          <h1 className="font-heading text-2xl font-bold text-heading">
            You order didn't create.
          </h1>
          <p className="text-sm text-body">Please try again to book.</p>
        </div>
      </div>
    )
  }

  const doctor = await getPublicDoctorById(data.doctorId)

  return (
    <StripePaymentForm
      summary={data}
      doctor={doctor ?? null}
      orderId={orderId}
    />
  )
}
