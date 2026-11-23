import { Component, type ErrorInfo, type ReactNode } from "react"
import ErrorFallback from "../../core/components/ErrorFallback"

interface Props {
  readonly children: ReactNode
}

interface State {
  hasError: boolean
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Render error:", error, info.componentStack)
  }

  render() {
    return this.state.hasError ? <ErrorFallback /> : this.props.children
  }
}