import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { connection } from "next/server"

import {
  AUTH_ROUTES,
  DEFAULT_USER_ROLE,
  ROLE_DASHBOARD_ROUTES,
} from "@/const/auth"
import { getAuth } from "@/lib/auth"

export default async function DashboardPage() {
  await connection()
  const session = await getAuth().api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect(AUTH_ROUTES.signIn)
  }

  const role = session.user.role
  const redirectTo =
    role === "patient" || role === "doctor" || role === "admin"
      ? ROLE_DASHBOARD_ROUTES[role]
      : ROLE_DASHBOARD_ROUTES[DEFAULT_USER_ROLE]

  redirect(redirectTo)
}
