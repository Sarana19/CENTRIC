import { Mail, MessageSquareText, Truck } from "lucide-react"
import Container from "../../../core/components/Container"
import Reveal from "../../../core/components/Reveal"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { CONTACT } from "../../../core/constants/contact"
import { BTN_PRIMARY } from "../../../core/constants/styles"
import { buildWhatsAppLink } from "../../../core/utils/whatsapp"
import ContactCard from "../components/ContactCard"
import SocialLinks from "../components/SocialLinks"
import { useShippingText } from "../../../core/hooks/useShippingText"
import { useDocumentMeta } from "../../../core/hooks/useDocumentMeta"

export default function ContactPage() {
  const { t } = useLanguage()
  const shipping = useShippingText()

  const whatsappLink = buildWhatsAppLink(CONTACT.whatsappNumber)
  const orderLink = buildWhatsAppLink(CONTACT.whatsappNumber, t("contact.orders.message"))
  useDocumentMeta({ title: t("contact.title") })
  return (
    <section className="overflow-hidden py-8 lg:py-10">
      <Container>
        <div className="mx-auto flex max-w-xl flex-col gap-6 lg:max-w-3xl lg:gap-8">
          <Reveal direction="top" className="text-center">
            <span className="mx-auto mb-3 block h-0.5 w-10 bg-primary" />
            <h1 className="text-h2 uppercase">{t("contact.title")}</h1>
            <p className="mt-2 text-body-sm text-muted sm:text-body">{t("contact.subtitle")}</p>
          </Reveal>

          <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
            <Reveal direction="end" delay={100}>
              <ContactCard
                icon={MessageSquareText}
                label={t("contact.whatsapp.label")}
                title={t("contact.whatsapp.title")}
                value={CONTACT.whatsappDisplay}
                valueHref={whatsappLink}
                valueLtr
                hint={t("contact.whatsapp.hours")}
                highlight
              />
            </Reveal>

            <Reveal direction="end" delay={200}>
              <ContactCard
                icon={Mail}
                label={t("contact.email.label")}
                title={t("contact.email.title")}
                value={CONTACT.email}
                valueHref={`mailto:${CONTACT.email}`}
                valueLtr
                hint={t("contact.email.hint")}
              />
            </Reveal>

            <Reveal direction="end" delay={300} className="lg:col-span-2">
              <ContactCard
                icon={Truck}
                label={t("contact.orders.label")}
                title={t("contact.orders.title")}
                description={t("contact.orders.text")}
                hint={`${shipping.cheapest} · ${shipping.flat}`}
              >
                <a
                  href={orderLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={BTN_PRIMARY}
                >
                  {t("contact.orders.button")}
                </a>
              </ContactCard>
            </Reveal>
          </div>

          <Reveal direction="fade" delay={400}>
            <SocialLinks />
          </Reveal>
        </div>
      </Container>
    </section>
  )
}