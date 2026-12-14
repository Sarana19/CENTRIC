import Hero from "../components/Hero"
import CategoriesSection from "../components/CategoriesSection"
import ValuesSection from "../components/ValuesSection"
import ContactCta from "../components/ContactCta"
import NewArrivalsSection from "../components/NewArrivalsSection"
import { useDocumentMeta } from "../../../core/hooks/useDocumentMeta"

export default function HomePage() {
  useDocumentMeta()
  return (
    <>
      <Hero />
      <CategoriesSection />
      <NewArrivalsSection />
      <ValuesSection />
      <ContactCta />
    </>
  )
}