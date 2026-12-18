import { useRef, useState } from "react"
import { useBlocker } from "react-router-dom"
import { useUnsavedWarning } from "./useUnsavedWarning"

interface UnsavedGuard {
  readonly dialogOpen: boolean
  readonly requestCancel: () => void
  readonly keepEditing: () => void
  readonly discard: () => void
  readonly allowLeave: () => void
}
export function useUnsavedGuard(isDirty: boolean, onCancel: () => void): UnsavedGuard {
  const [confirmCancel, setConfirmCancel] = useState(false)
  const leaving = useRef(false)

  useUnsavedWarning(isDirty)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname
  )

  return {
    dialogOpen: confirmCancel || blocker.state === "blocked",
    requestCancel: () => (isDirty ? setConfirmCancel(true) : onCancel()),
    keepEditing: () => {
      setConfirmCancel(false)
      if (blocker.state === "blocked") blocker.reset()
    },
    discard: () => {
      if (blocker.state === "blocked") {
        blocker.proceed()
        return
      }
      leaving.current = true
      setConfirmCancel(false)
      onCancel()
    },
    allowLeave: () => {
      leaving.current = true
    },
  }
}