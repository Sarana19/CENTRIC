import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { CART_STORAGE_KEY, MAX_QTY } from "../constants/cart"
import type { CartChange, CartItem, Reconciliation } from "../types"
import { loadCart, saveCart } from "../utils/cartStorage"
import { CartContext, type AddToCartInput } from "./CartContext"
import { getCardImage } from "../../products/utils/productHelpers"

export default function CartProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [items, setItems] = useState<CartItem[]>(loadCart)
  const [changes, setChanges] = useState<CartChange[]>([])
  useEffect(() => {
    saveCart(items)
  }, [items])

  
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) setItems(loadCart())
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const addItem = useCallback(({ product, pack, quantity = 1 }: AddToCartInput) => {
  const maxQty = Math.min(MAX_QTY, pack.stock)
  if (maxQty < 1) return

  setItems((prev) => {
    const existing = prev.find((item) => item.packId === pack.id)
    if (existing) {
      return prev.map((item) =>
        item.packId === pack.id
          ? { ...item, maxQty, quantity: Math.min(maxQty, item.quantity + quantity) }
          : item
      )
    }
    return [
      ...prev,
      {
        packId: pack.id,
        productId: product.id,
        nameEn: product.nameEn,
        nameAr: product.nameAr,
        image: getCardImage(product),
        category: product.category,
        pieces: pack.pieces,
        price: pack.price,
        quantity: Math.min(maxQty, quantity),
        maxQty,
      },
    ]
  })
}, [])

const updateQuantity = useCallback((packId: string, quantity: number) => {
  setItems((prev) =>
    prev.map((item) =>
      item.packId === packId
        ? { ...item, quantity: Math.min(item.maxQty, Math.max(1, quantity)) }
        : item
    )
  )
}, [])

const removeItem = useCallback((packId: string) => {
  setItems((prev) => prev.filter((item) => item.packId !== packId))
}, [])
  const clear = useCallback(() => setItems([]), [])
  const applyReconciliation = useCallback((result: Reconciliation) => {
  if (result.changed) setItems(result.items)
  if (result.changes.length > 0) setChanges((prev) => [...prev, ...result.changes])
}, [])

const dismissChanges = useCallback(() => setChanges([]), [])
  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  )

  const value = useMemo(
    () => ({ items, changes, count, subtotal, addItem, updateQuantity, removeItem, clear, applyReconciliation, dismissChanges }),
    [items, changes, count, subtotal, addItem, updateQuantity, removeItem, clear, applyReconciliation, dismissChanges]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}