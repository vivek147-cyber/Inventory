// src/components/product/QuickStockAdjust.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import { Plus, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { adjustStock } from '@/app/actions/stock'
import { toast } from 'sonner'
import { useAppStore } from '@/stores/useAppStore'

interface QuickStockAdjustProps {
  productId: string
  currentStock: number
  unit: string
}

export default function QuickStockAdjust({ productId, currentStock, unit }: QuickStockAdjustProps) {
  const [loading, setLoading] = useState(false)
  const [reason, setReason] = useState('')
  const [open, setOpen] = useState<'plus' | 'minus' | null>(null)
  
  // Local state for instant "Optimistic" feedback
  const [localStock, setLocalStock] = useState(currentStock)

  // Sync local stock if prop changes (external update)
  useEffect(() => {
    setLocalStock(currentStock)
  }, [currentStock])

  const { products, updateProductStock } = useAppStore()
  
  // Find latest stock from store if it exists (for progressive updates)
  const storeProduct = products.find(p => p.id === productId)
  const activeStock = storeProduct ? storeProduct.currentStock : currentStock

  // Ref for debouncing server calls
  const debounceTimer = useRef<NodeJS.Timeout | null>(null)

  const syncWithServer = async (targetStock: number) => {
    try {
      await adjustStock({
        productId,
        newStock: targetStock,
        reason: 'Quick adjust'
      })
      // Success is silent for rapid clicks to avoid popups spamming
    } catch (err: any) {
      toast.error(`Sync failed: ${err.message}`)
      // Rollback to what the props said
      updateProductStock(productId, currentStock)
      setLocalStock(currentStock)
    } finally {
      setLoading(false)
    }
  }

  const handleAdjust = async (e: React.FormEvent, type: 'plus' | 'minus') => {
    e.preventDefault()
    setLoading(true)
    
    const adjustment = type === 'plus' ? 1 : -1
    const targetStock = activeStock + adjustment

    // 1. Optimistic Update (Global Store & Local)
    updateProductStock(productId, targetStock)
    setLocalStock(targetStock)

    // 2. Debounced Sync
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => {
      syncWithServer(targetStock)
    }, 1000)

    setOpen(null)
    setReason('')
  }

  const handleQuickClick = (type: 'plus' | 'minus') => {
    const adjustment = type === 'plus' ? 1 : -1
    const target = activeStock + adjustment
    
    // Instant feedback
    setLocalStock(target)
    updateProductStock(productId, target)

    // Debounced Sync
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => {
      syncWithServer(target)
    }, 1200)
  }

  const AdjustForm = ({ type }: { type: 'plus' | 'minus' }) => (
    <form onSubmit={(e) => handleAdjust(e, type)} className="space-y-4">
      <div className="space-y-1">
        <p className="text-[10px] font-black text-[#E8660A] uppercase tracking-widest">Confirm Adjustment</p>
        <h4 className="text-lg font-bold text-[#1A1714]">
          {type === 'plus' ? "Add" : "Remove"} 1 {unit}?
        </h4>
      </div>

      <div className="space-y-2">
        <label className="text-[10px] font-bold text-[#9B9590] uppercase tracking-wider">Note (Optional)</label>
        <Input 
          placeholder="Why the change?"
          className="h-10 rounded-xl text-sm bg-[#F7F5F2] border-[#E2DDD8]"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          autoFocus
          autoComplete="off"
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button 
          type="button" 
          variant="ghost" 
          onClick={() => setOpen(null)}
          className="flex-1 h-10 rounded-xl text-xs font-semibold"
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={loading}
          className="flex-1 h-10 bg-[#E8660A] hover:bg-[#D45D09] text-white rounded-xl text-xs font-bold shadow-md shadow-orange-200"
        >
          {loading ? '...' : 'Confirm'}
        </Button>
      </div>
    </form>
  )

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center bg-[#F7F5F2] rounded-xl border border-[#E2DDD8] p-1 shadow-sm transition-colors overflow-hidden">
        {/* MINUS POPOVER */}
        <Popover open={open === 'minus'} onOpenChange={(iso) => !iso && setOpen(null)}>
          <PopoverTrigger 
            className="h-7 w-7 flex items-center justify-center rounded-lg hover:bg-white text-[#6B6560] transition-colors outline-none focus-visible:ring-1 focus-visible:ring-[#E8660A]"
            onClick={(e) => {
              if (e.shiftKey) {
                setOpen('minus')
              } else {
                handleQuickClick('minus')
              }
            }}
          >
            <Minus className="h-4 w-4" />
          </PopoverTrigger>
          <PopoverContent align="center" side="top" sideOffset={12} className="w-64 p-5 shadow-2xl border-[#E2DDD8]">
            <AdjustForm type="minus" />
          </PopoverContent>
        </Popover>
        
        <div className="px-3 min-w-[3.5rem] text-center border-x border-[#E2DDD8]/50 cursor-pointer" onClick={() => setOpen('plus')}>
          <span className={cn(
            "text-sm font-bold transition-colors",
            localStock !== currentStock ? "text-[#E8660A]" : "text-[#1A1714]"
          )}>{localStock}</span>
          <span className="text-[10px] text-[#9B9590] ml-1 uppercase">{unit}</span>
        </div>

        {/* PLUS POPOVER */}
        <Popover open={open === 'plus'} onOpenChange={(iso) => !iso && setOpen(null)}>
          <PopoverTrigger 
            className="h-7 w-7 flex items-center justify-center rounded-lg hover:bg-white text-[#6B6560] transition-colors outline-none focus-visible:ring-1 focus-visible:ring-[#E8660A]"
            onClick={(e) => {
              if (e.shiftKey) {
                setOpen('plus')
              } else {
                handleQuickClick('plus')
              }
            }}
          >
            <Plus className="h-4 w-4" />
          </PopoverTrigger>
          <PopoverContent align="center" side="top" sideOffset={12} className="w-64 p-5 shadow-2xl border-[#E2DDD8]">
            <AdjustForm type="plus" />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
