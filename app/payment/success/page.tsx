import Link from "next/link"
import { CheckCircle2 } from "lucide-react"

type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const params = await searchParams
  const sessionId = Array.isArray(params.session_id)
    ? params.session_id[0]
    : params.session_id


    await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/stripe/webhook`, {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
    },
    body: JSON.stringify({
      sessionId
    }),
  })
  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
        <CheckCircle2 className="mx-auto size-14 text-success" />
        <h1 className="mt-4 font-heading text-2xl font-bold text-heading">
          Payment Successful
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-body">
          Your payment has been completed successfully.
        </p>

        {sessionId ? (
          <div className="mt-5 rounded-xl bg-surface-subtle p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-caption">
              Stripe Session ID
            </p>
            <p className="mt-1 break-all font-number text-sm text-heading">
              {sessionId}
            </p>
          </div>
        ) : null}

        <Link
          href="/dashboard/patient"
          className="mt-6 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-90"
        >
          Go to Dashboard
        </Link>
      </div>
    </main>
  )
}
