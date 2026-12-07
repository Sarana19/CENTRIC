import Hero from "../components/Hero"
import CategoriesSection from "../components/CategoriesSection"
import ValuesSection from "../components/ValuesSection"
import ContactCta from "../components/ContactCta"
import NewArrivalsSection from "../components/NewArrivalsSection"
import ShippingBand from "../components/ShippingBand"
import { useDocumentMeta } from "../../../core/hooks/useDocumentMeta"

export default function HomePage() {
  useDocumentMeta()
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