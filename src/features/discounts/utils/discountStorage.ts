const STORAGE_KEY = "centric-discount-code"


let memoryCode: string | null = null
const listeners = new Set<() => void>()

export function readCode(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? memoryCode
  } catch {
    return memoryCode
  }
}

export function writeCode(code: string | null): void {
  memoryCode = code
  try {
    if (code === null) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, code)
  } catch {
    //
  }
  listeners.forEach((listener) => listener())
}


export function subscribeCode(listener: () => void): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener()
  }
  window.addEventListener("storage", onStorage)

  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}