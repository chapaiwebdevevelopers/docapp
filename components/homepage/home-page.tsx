import type { DoctorDirectoryItem } from "@/type/doctors"
import FeaturedDoctors from "@/components/homepage/featured-doctors"
import Hero from "@/components/homepage/hero"
import {
  CallToActionSection,
  FAQSection,
  FeaturesSection,
  HowItWorksSection,
  SiteFooter,
  SpecialtiesSection,
  TrustBar,
} from "@/components/homepage/home-page-sections"

interface HomePageProps {
  doctors: DoctorDirectoryItem[]
  doctorLoadError?: string
}

export default function HomePage({ doctors, doctorLoadError }: HomePageProps) {
  return (
    <>
      <main className="min-h-screen bg-page text-heading">
        <Hero />
        <TrustBar />
        <SpecialtiesSection />
        <FeaturedDoctors doctors={doctors} errorMessage={doctorLoadError} />
        <HowItWorksSection />
        <FeaturesSection />
        <FAQSection />
        <CallToActionSection />
      </main>
      <SiteFooter />
    </>
  )
}
