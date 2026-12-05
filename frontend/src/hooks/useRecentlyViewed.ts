import { useState, useEffect } from 'react'

const KEY = 'to_recently_viewed'
const MAX = 5

export interface RecentItem {
  id: string
  name: string
  price: number
  image: string | null
  grade: string
}

export function useRecentlyViewed() {
  const [items, setItems] = useState<RecentItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '[]')
    } catch {
      return []
    }
  })

  const addItem = (item: RecentItem) => {
    setItems(prev => {
      const filtered = prev.filter(i => i.id !== item.id)
      const next = [item, ...filtered].slice(0, MAX)
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }

  return { items, addItem }
}
