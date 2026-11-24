import Hero from "../components/Hero"
import CategoriesSection from "../components/CategoriesSection"
import FeaturedSection from "../components/FeaturedSection"
import ValuesSection from "../components/ValuesSection"
import ContactCta from "../components/ContactCta"

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoriesSection />
      <FeaturedSection />
      <ValuesSection />
      <ContactCta />
    </>
  )
}