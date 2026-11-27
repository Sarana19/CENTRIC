import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { CART_STORAGE_KEY, MAX_QTY } from "../constants/cart"
import type { CartItem } from "../types"
import { loadCart, saveCart } from "../utils/cartStorage"
import { CartContext, type AddToCartInput } from "./CartContext"

export default function CartProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [items, setItems] = useState<CartItem[]>(loadCart)

  useEffect(() => {
    saveCart(items)
  }, [items])

  // لو السلة اتغيرت من تاب تاني
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) setItems(loadCart())
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const addItem = useCallback(({ product, variant, quantity = 1 }: AddToCartInput) => {
    const maxQty = Math.min(MAX_QTY, variant.stock)
    if (maxQty < 1) return

    setItems((prev) => {
      const existing = prev.find((item) => item.variantId === variant.id)
      if (existing) {
        return prev.map((item) =>
          item.variantId === variant.id
            ? { ...item, maxQty, quantity: Math.min(maxQty, item.quantity + quantity) }
            : item
        )
      }
      return [
        ...prev,
        {
          variantId: variant.id,
          productId: product.id,
          nameEn: product.nameEn,
          nameAr: product.nameAr,
          image: product.image,
          category: product.category,
          price: product.price,
          size: variant.size,
          colorEn: variant.colorEn,
          colorAr: variant.colorAr,
          quantity: Math.min(maxQty, quantity),
          maxQty,
        },
      ]
    })
  }, [])

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.variantId === variantId
          ? { ...item, quantity: Math.min(item.maxQty, Math.max(1, quantity)) }
          : item
      )
    )
  }, [])

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  )

  const value = useMemo(
    () => ({ items, count, subtotal, addItem, updateQuantity, removeItem, clear }),
    [items, count, subtotal, addItem, updateQuantity, removeItem, clear]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}