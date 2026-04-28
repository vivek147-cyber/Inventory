// src/types/inventory.ts

export interface Product {
  id: string
  name: string
  categoryId: string | null
  category: string // Name of the category
  emoji: string
  unit: string
  currentStock: number
  lowStockAt: number
  lastPricePaid: number | null
  notes?: string | null
  isActive?: boolean
}

export interface Category {
  id: string
  name: string
  emoji?: string | null
  color?: string | null
}
