import { useState, type ImgHTMLAttributes } from "react"

interface SafeImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "onError"> {
  readonly alt: string
}

export default function SafeImage({ alt, className = "", ...rest }: SafeImageProps) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return <div role="img" aria-label={alt} className={`bg-line ${className}`} />
  }

  return (
    <img
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  )
}