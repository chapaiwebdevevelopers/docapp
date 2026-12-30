"use server"

import { actionMethod } from "../../actionmethod"

export interface PatientProfileData {
  name?: string
  age?: number | string
  gender?: string
  phone?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function unwrapProfile(response: unknown): Record<string, unknown> | null {
  let current = response

  for (let depth = 0; depth < 4; depth += 1) {
    if (Array.isArray(current)) {
      current = current[0]
      continue
    }

    if (!isRecord(current)) return null

    const nested = [current.data, current.user, current.profile].find(
      (value) => isRecord(value) || Array.isArray(value)
    )
    if (!nested) return current

    current = nested
  }

  return isRecord(current) ? current : null
}

function ageFromDateOfBirth(value: string) {
  const dateOfBirth = new Date(value)
  if (!Number.isFinite(dateOfBirth.getTime())) return undefined

  const today = new Date()
  let age = today.getFullYear() - dateOfBirth.getFullYear()
  const hasHadBirthday =
    today.getMonth() > dateOfBirth.getMonth() ||
    (today.getMonth() === dateOfBirth.getMonth() &&
      today.getDate() >= dateOfBirth.getDate())
  if (!hasHadBirthday) age -= 1
  return age >= 0 ? age : undefined
}

export async function getPatientProfile(
  patientId: string
): Promise<PatientProfileData | null> {
  if (!patientId.trim()) {
    throw new Error("A patient ID is required to load the patient profile.")
  }

  const response = await actionMethod(
    "GET",
    `/users?userId=${encodeURIComponent(patientId)}`
  )
  const profile = unwrapProfile(response)
  if (!profile) return null

  const rawId = profile.id ?? profile._id ?? profile.userId
  const profileId =
    typeof rawId === "string"
      ? rawId
      : isRecord(rawId) && typeof rawId.$oid === "string"
        ? rawId.$oid
        : undefined
  if (!profileId || profileId !== patientId) {
    throw new Error("The patient profile endpoint returned a different user.")
  }

  let age: number | string | undefined
  if (typeof profile.age === "number" && Number.isFinite(profile.age)) {
    age = profile.age
  } else if (typeof profile.age === "string" && profile.age.trim()) {
    age = profile.age.trim()
  } else if (typeof profile.dateOfBirth === "string") {
    age = ageFromDateOfBirth(profile.dateOfBirth)
  }

  return {
    name: typeof profile.name === "string" ? profile.name : undefined,
    age,
    gender: typeof profile.gender === "string" ? profile.gender : undefined,
    phone: typeof profile.phone === "string" ? profile.phone : undefined,
  }
}
