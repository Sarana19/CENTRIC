import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LanguageProvider from "../../core/contexts/language/LanguageProvider";
import ErrorBoundary from "./ErrorBoundary";
import { toAppError } from "../../core/errors/toAppError";
import CartProvider from "../../features/cart/context/CartProvider";
import AdminAuthProvider from "../../features/admin/auth/context/AdminAuthProvider";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const { kind } = toAppError(error);
        return (kind === "network" || kind === "server") && failureCount < 2;
      },
    },
  },
});
export default function AppProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ErrorBoundary>
          <CartProvider>
            <AdminAuthProvider>{children}</AdminAuthProvider>
          </CartProvider>
        </ErrorBoundary>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
