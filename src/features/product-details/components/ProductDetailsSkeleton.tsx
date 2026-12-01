import Container from "../../../core/components/Container"
import { IMAGE_ASPECT_CLASS } from "../../../core/constants/images"
export default function ProductDetailsSkeleton() {
  return (
    <section className="py-4 lg:py-6" aria-hidden="true">
      <Container>
        <div className="h-4 w-48 animate-pulse bg-line" />

        <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
          
          <div className="flex flex-col items-center">
            <div className={`${IMAGE_ASPECT_CLASS} w-full max-w-md animate-pulse bg-line lg:h-[clamp(20rem,calc(100dvh_-_var(--header-h)_-_10.5rem),40rem)] lg:w-auto lg:max-w-full`} />
            <div className="mt-3 hidden gap-2 md:flex">
              <div className={`${IMAGE_ASPECT_CLASS} w-14 animate-pulse bg-line lg:aspect-square`} />
              <div className={`${IMAGE_ASPECT_CLASS} w-14 animate-pulse bg-line lg:aspect-square`} />
              <div className={`${IMAGE_ASPECT_CLASS} w-14 animate-pulse bg-line lg:aspect-square`} />
            </div>
          </div>

          
          <div className="flex flex-col gap-5">
            <div className="h-3 w-16 animate-pulse bg-line" />
            <div className="h-8 w-3/4 animate-pulse bg-line" />
            <div className="h-6 w-32 animate-pulse bg-line" />
            <div className="h-12 w-full animate-pulse bg-line" />
            <div className="h-10 w-40 animate-pulse bg-line" />
            <div className="h-12 w-64 animate-pulse bg-line" />
            <div className="h-12 w-full animate-pulse bg-line" />
          </div>
        </div>
      </Container>
    </section>
  )
}