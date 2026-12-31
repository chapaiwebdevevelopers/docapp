import { getAuth } from "@/lib/auth"

const DEMO_ROLES = ["admin", "doctor", "patient"] as const

type DemoRole = (typeof DEMO_ROLES)[number]

const DEMO_CREDENTIALS: Record<
  DemoRole,
  { email: string | undefined; password: string | undefined }
> = {
  admin: {
    email: process.env.DEMO_ADMIN_EMAIL,
    password: process.env.DEMO_ADMIN_PASSWORD,
  },
  doctor: {
    email: process.env.DEMO_DOCTOR_EMAIL,
    password: process.env.DEMO_DOCTOR_PASSWORD,
  },
  patient: {
    email: process.env.DEMO_PATIENT_EMAIL,
    password: process.env.DEMO_PATIENT_PASSWORD,
  },
}

function isDemoRole(value: unknown): value is DemoRole {
  return DEMO_ROLES.some((role) => role === value)
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object"
}

export async function POST(request: Request) {
  const demoLoginAllowed =
    process.env.DEMO_LOGIN_ENABLED === "true" &&
    (process.env.NODE_ENV === "development" ||
      process.env.VERCEL_ENV === "preview")

  if (!demoLoginAllowed) {
    return Response.json(
      { message: "Demo sign-in is unavailable." },
      {
        status: 404,
      }
    )
  }

  const origin = request.headers.get("origin")
  if (!origin || origin !== new URL(request.url).origin) {
    return Response.json(
      { message: "Invalid request origin." },
      { status: 403 }
    )
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json(
      { message: "Expected a JSON request body." },
      { status: 400 }
    )
  }

  if (!isObject(payload) || !isDemoRole(payload.role)) {
    return Response.json(
      { message: "Select a valid demo role." },
      { status: 400 }
    )
  }

  const credentials = DEMO_CREDENTIALS[payload.role]
  if (!credentials.email || !credentials.password) {
    return Response.json(
      { message: "Demo sign-in credentials are not configured on the server." },
      { status: 503 }
    )
  }

  const authResponse = await getAuth().api.signInEmail({
    body: {
      email: credentials.email,
      password: credentials.password,
      rememberMe: true,
    },
    headers: request.headers,
    asResponse: true,
  })

  if (!authResponse.ok) return authResponse

  const result: unknown = await authResponse.clone().json()
  if (
    !isObject(result) ||
    !isObject(result.user) ||
    result.user.role !== payload.role
  ) {
    return Response.json(
      {
        message:
          "The configured demo account does not match the selected role.",
      },
      { status: 403 }
    )
  }

  return authResponse
}
