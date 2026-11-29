import Hero from "../components/Hero"
import CategoriesSection from "../components/CategoriesSection"
import ValuesSection from "../components/ValuesSection"
import ContactCta from "../components/ContactCta"
import NewArrivalsSection from "../components/NewArrivalsSection"
import ShippingBand from "../components/ShippingBand"

export default function HomePage() {
  return (
    <>
      <Hero />
      <ShippingBand />
      <CategoriesSection />
      <NewArrivalsSection />
      <ValuesSection />
      <ContactCta />
    </>
  )
}