import { useEffect } from "react"
import { useLanguage } from "./useLanguage"

interface DocumentMeta {
  title?: string
  description?: string
  noIndex?: boolean
}

function ensureMeta(attr: "name" | "property", key: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!element) {
    element = document.createElement("meta")
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }
  return element
}

export function useDocumentMeta({ title, description, noIndex = false }: DocumentMeta = {}) {
  const { t } = useLanguage()

  useEffect(() => {
    const appName = t("common.appName")
    const fullTitle = title ? `${title} | ${appName}` : `${appName} – ${t("nav.tagline")}`
    const text = (description ?? t("meta.description")).slice(0, 160)

    document.title = fullTitle
    ensureMeta("name", "description").setAttribute("content", text)
    ensureMeta("property", "og:title").setAttribute("content", fullTitle)
    ensureMeta("property", "og:description").setAttribute("content", text)
  }, [title, description, t])

  useEffect(() => {
    if (!noIndex) return
    const element = ensureMeta("name", "robots")
    element.setAttribute("content", "noindex, nofollow")
    return () => element.remove()
  }, [noIndex])
}