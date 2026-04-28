// src/components/providers/ModalProvider.tsx
'use client'

import { useEffect, useState } from 'react'
import AddProductModal from '@/components/modals/AddProductModal'
import AddDeliveryModal from '@/components/modals/AddDeliveryModal'
import RecordSaleModal from '@/components/modals/RecordSaleModal'

interface ModalProviderProps {
  products: { id: string, name: string, currentStock: number, unit: string }[]
}

export default function ModalProvider({ products }: ModalProviderProps) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return null
  }

  return (
    <>
      <AddProductModal />
      <AddDeliveryModal products={products} />
      <RecordSaleModal products={products} />
    </>
  )
}

