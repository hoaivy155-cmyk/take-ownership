import React, { createContext, useContext, useState, useEffect } from 'react'

export interface CartItem {
  product_id: string
  name: string
  price: number
  quantity: number
  image: string | null
  stock: number
}

interface CartCtx {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  updateQty: (product_id: string, qty: number) => void
  removeItem: (product_id: string) => void
  clearCart: () => void
  totalCount: number
}

const CartContext = createContext<CartCtx | null>(null)

const STORAGE_KEY = 'to_cart'

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = (incoming: Omit<CartItem, 'quantity'>) => {
    setItems(prev => {
      const existing = prev.find(i => i.product_id === incoming.product_id)
      if (existing) {
        const newQty = Math.min(existing.quantity + 1, incoming.stock)
        return prev.map(i => i.product_id === incoming.product_id ? { ...i, quantity: newQty } : i)
      }
      return [...prev, { ...incoming, quantity: 1 }]
    })
  }

  const updateQty = (product_id: string, qty: number) => {
    setItems(prev =>
      qty <= 0
        ? prev.filter(i => i.product_id !== product_id)
        : prev.map(i => i.product_id === product_id ? { ...i, quantity: qty } : i)
    )
  }

  const removeItem = (product_id: string) => {
    setItems(prev => prev.filter(i => i.product_id !== product_id))
  }

  const clearCart = () => setItems([])

  const totalCount = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, addItem, updateQty, removeItem, clearCart, totalCount }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be inside CartProvider')
  return ctx
}
