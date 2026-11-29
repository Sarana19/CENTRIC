import { Truck } from "lucide-react"
import Container from "../../../core/components/Container"
import Reveal from "../../../core/components/Reveal"
import { useShippingText } from "../../../core/hooks/useShippingText"

export default function ShippingBand() {
  const shipping = useShippingText()

  return (
    <section className="overflow-hidden bg-ink text-white">
      <Container className="flex flex-col items-start gap-6 py-10 md:flex-row md:items-center md:justify-between lg:py-12">
        <Reveal direction="start" className="flex items-center gap-5">
          <Truck size={40} className="shrink-0 text-primary" />
          <p className="font-heading text-display font-bold leading-none">{shipping.price}</p>
        </Reveal>

        <Reveal direction="end">
          <h2 className="text-h3">{shipping.cheapest}</h2>
          <p className="mt-2 text-body text-white/70">
            {shipping.flat} · {shipping.areas}
          </p>
        </Reveal>
      </Container>
    </section>
  )
}