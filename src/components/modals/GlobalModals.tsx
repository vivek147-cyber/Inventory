// src/components/modals/GlobalModals.tsx
'use client'

import { useEffect, useState } from 'react'
import { getProductsShort } from '@/app/actions/products'
import AddProductModal from './AddProductModal'
import AddDeliveryModal from './AddDeliveryModal'
import RecordSaleModal from './RecordSaleModal'
import AdjustStockModal from './AdjustStockModal'
import AddCategoryModal from './AddCategoryModal'

export default function GlobalModals() {
  const [products, setProducts] = useState<any[]>([])

  useEffect(() => {
    const loadProducts = async () => {
      const data = await getProductsShort()
      setProducts(data)
    }
    loadProducts()
  }, [])

  return (
    <>
      <AddProductModal />
      <AddDeliveryModal products={products} />
      <RecordSaleModal products={products} />
      <AdjustStockModal products={products} />
      <AddCategoryModal />
    </>
  )
}
