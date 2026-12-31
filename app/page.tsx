import type { Metadata } from "next"

import HomePage from "@/components/homepage/home-page"
import type { DoctorDirectoryItem } from "@/type/doctors"
import { findDoctors, normalizeDoctorRes } from "@/lib/api/public/findDoctors"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "CuraCloud | Find and Book Doctors",
  description:
    "Explore verified doctor profiles, compare specialties, and find an appointment that fits your schedule.",
}

export default async function Page() {
  let doctors: DoctorDirectoryItem[] = []
  let doctorLoadError: string | undefined

  try {
    const response = await findDoctors()
    doctors = normalizeDoctorRes(response).doctors.slice(0, 6)
  } catch (error) {
    console.error("Could not load homepage doctor profiles:", error)
    doctorLoadError =
      "Doctor profiles are currently unavailable. Please try again later."
  }

  return <HomePage doctors={doctors} doctorLoadError={doctorLoadError} />
}
