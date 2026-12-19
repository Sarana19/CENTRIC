import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { CART_STORAGE_KEY } from "../constants/cart"
import type { CartChange, CartItem, Reconciliation } from "../types"
import { getMaxQuantity, reservedUnits, unitsPerPack } from "../utils/cartStock"
import { loadCart, saveCart } from "../utils/cartStorage"
import { CartContext, type AddToCartInput } from "./CartContext"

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
    setItems((prev) => {
    
      const fresh = prev.map((item) =>
        item.productId === product.id ? { ...item, stockUnits: product.stockUnits } : item
      )

    
      const free = product.stockUnits - reservedUnits(fresh, product.id, pack.id)
      const maxQty = Math.floor(free / unitsPerPack(pack.pieces))
      if (maxQty < 1) return prev

      const existing = fresh.find((item) => item.packId === pack.id)
      if (existing) {
        return fresh.map((item) =>
          item.packId === pack.id
            ? { ...item, quantity: Math.min(maxQty, item.quantity + quantity) }
            : item
        )
      }

      return [
        ...fresh,
        {
          packId: pack.id,
          productId: product.id,
          nameEn: product.nameEn,
          nameAr: product.nameAr,
          image: product.image,
          category: product.category,
          pieces: pack.pieces,
          price: pack.price,
          quantity: Math.min(maxQty, quantity),
          stockUnits: product.stockUnits,
        },
      ]
    })
  }, [])

  const updateQuantity = useCallback((packId: string, quantity: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.packId !== packId) return item
        const max = Math.max(1, getMaxQuantity(prev, item))
        return { ...item, quantity: Math.min(max, Math.max(1, quantity)) }
      })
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
    () => ({
      items,
      changes,
      count,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clear,
      applyReconciliation,
      dismissChanges,
    }),
    [items, changes, count, subtotal, addItem, updateQuantity, removeItem, clear, applyReconciliation, dismissChanges]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}