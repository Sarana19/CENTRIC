import { useCallback, useEffect, useState } from "react"

export function useCopyToClipboard(resetMs = 2000) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), resetMs)
    return () => clearTimeout(id)
  }, [copied, resetMs])

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false) 
    }
  }, [])

  return { copied, copy }
}