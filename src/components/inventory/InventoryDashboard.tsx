// src/components/inventory/InventoryDashboard.tsx
'use client'

import { useEffect, useMemo, useState, useRef } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import InventoryToolbar from './InventoryToolbar'
import InventoryTable from './InventoryTable'
import { Product } from '@/types/inventory'
import StatsRow from './StatsRow'
import { Button } from '@/components/ui/button'
import { getProductsPaginated } from '@/app/actions/products'
import { Loader2 } from 'lucide-react'

interface InventoryDashboardProps {
  initialProducts: Product[]
  initialHasMore: boolean
  initialNextCursor: string | null
  stats: {
    totalProducts: number
    lowStock: number
    outOfStock: number
    monthlySpend: number
  }
}

export default function InventoryDashboard({ 
  initialProducts, 
  initialHasMore,
  initialNextCursor,
  stats: serverStats 
}: InventoryDashboardProps) {
  const { 
    products, 
    setProducts,
    searchQuery,
    statusFilter,
    categoryFilter
  } = useAppStore()

  const [hasMore, setHasMore] = useState(initialHasMore)
  const [nextCursor, setNextCursor] = useState(initialNextCursor)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  
  // Track if we are on the initial mount to prevent double fetch
  const isMounted = useRef(false)

  // Hydrate store on mount with server data
  useEffect(() => {
    setProducts(initialProducts)
    setHasMore(initialHasMore)
    setNextCursor(initialNextCursor)
    isMounted.current = true
  }, [initialProducts, initialHasMore, initialNextCursor, setProducts])

  // Watch for filter changes and refetch page 1
  useEffect(() => {
    if (!isMounted.current) return

    const fetchFiltered = async () => {
      setLoading(true)
      try {
        const result = await getProductsPaginated({
          limit: 50,
          search: searchQuery,
          status: statusFilter,
          categoryId: categoryFilter || undefined
        })
        setProducts(result.items)
        setHasMore(result.hasMore)
        setNextCursor(result.nextCursor)
      } finally {
        setLoading(false)
      }
    }

    const timer = setTimeout(fetchFiltered, 100) // Small delay to avoid race with hydration
    return () => clearTimeout(timer)
  }, [searchQuery, statusFilter, categoryFilter, setProducts])

  const loadMore = async () => {
    if (loadingMore || !nextCursor) return
    setLoadingMore(true)
    try {
      const result = await getProductsPaginated({
        cursor: nextCursor,
        limit: 50,
        search: searchQuery,
        status: statusFilter,
        categoryId: categoryFilter || undefined
      })
      
      setProducts([...products, ...result.items])
      setHasMore(result.hasMore)
      setNextCursor(result.nextCursor)
    } finally {
      setLoadingMore(false)
    }
  }

  const stats = useMemo(() => ({
    ...serverStats
  }), [serverStats])

  return (
    <div className="space-y-6">
      <StatsRow stats={stats} />
      <div className="space-y-4 pt-4">
        <InventoryToolbar />
        
        {loading && products.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center gap-4 bg-white rounded-[2rem] border-2 border-[#F7F5F2]">
            <Loader2 className="h-8 w-8 animate-spin text-[#E8660A]" />
            <p className="text-sm font-bold text-[#9B9590] uppercase tracking-widest">Searching Inventory...</p>
          </div>
        ) : (
          <>
            <div className={loading ? "opacity-50 pointer-events-none transition-opacity" : "transition-opacity"}>
              <InventoryTable products={products} />
            </div>

            {hasMore && (
              <div className="flex justify-center py-8">
                <Button 
                  onClick={loadMore} 
                  disabled={loadingMore || loading}
                  variant="outline"
                  className="h-12 px-10 rounded-xl border-2 border-[#E2DDD8] text-[#1A1714] font-bold hover:bg-white hover:border-[#E8660A] transition-all"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Loading More...
                    </>
                  ) : (
                    'Load More Products'
                  )}
                </Button>
              </div>
            )}

            {!hasMore && products.length > 0 && products.length >= 50 && (
              <p className="text-center text-[10px] font-black uppercase tracking-widest text-[#9B9590] pb-8">
                You've reached the end of the list
              </p>
            )}
            
            {!loading && products.length === 0 && (
              <div className="h-64 flex flex-col items-center justify-center gap-2 bg-[#F7F5F2] rounded-[2rem] border-2 border-dashed border-[#E2DDD8]">
                <p className="text-lg font-black text-[#6B6560]">No products found</p>
                <p className="text-sm text-[#9B9590]">Try adjusting your filters or search term</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
