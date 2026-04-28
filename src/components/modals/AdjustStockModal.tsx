// src/components/modals/AdjustStockModal.tsx
'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { adjustStock } from '@/app/actions/stock'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

interface ProductShort {
  id: string
  name: string
  currentStock: number
  unit: string
}

export default function AdjustStockModal({ products }: { products: ProductShort[] }) {
  const { isAdjustStockModalOpen, closeAdjustStockModal, selectedProductId } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [newStock, setNewStock] = useState(0)
  const [reason, setReason] = useState('')

  const product = products.find(p => p.id === selectedProductId)

  useEffect(() => {
    if (isAdjustStockModalOpen && product) {
      setNewStock(product.currentStock)
      setReason('')
    }
  }, [isAdjustStockModalOpen, product])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProductId) return
    
    setLoading(true)

    try {
      await adjustStock({
        productId: selectedProductId,
        newStock,
        reason
      })
      toast.success('Stock adjusted successfully')
      closeAdjustStockModal()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isAdjustStockModalOpen} onOpenChange={closeAdjustStockModal}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-[#E8660A]">Adjust Stock</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#F7F5F2] border border-[#E2DDD8]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6560] mb-1">Product</p>
              <p className="text-lg font-bold text-[#1A1714]">{product?.name || 'Loading...'}</p>
              <p className="text-sm text-[#9B9590]">Current: {product?.currentStock} {product?.unit}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newStockInput" className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">New Stock Level</Label>
              <div className="flex items-center gap-3">
                <Input 
                  id="newStockInput"
                  type="number" 
                  step="0.1"
                  className="h-11 bg-[#F7F5F2] border-[#E2DDD8] rounded-xl text-lg font-bold"
                  value={isNaN(newStock) ? '' : newStock} 
                  onChange={(e) => setNewStock(e.target.value === '' ? NaN : parseFloat(e.target.value))} 
                  required 
                />
                <span className="text-[#6B6560] font-medium">{product?.unit}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="adjustmentReason" className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Reason (Optional)</Label>
              <select 
                id="adjustmentReason"
                className="w-full h-11 px-3 rounded-xl border border-[#E2DDD8] bg-[#F7F5F2] text-sm focus:outline-none focus:ring-1 focus:ring-[#E8660A]"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option value="">Select Reason...</option>
                <option value="Physical Count">Physical Count</option>
                <option value="Damaged">Damaged / Expired</option>
                <option value="Return">Customer Return</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-[#E2DDD8]">
            <Button type="button" variant="ghost" onClick={closeAdjustStockModal} className="rounded-xl">Cancel</Button>
            <Button 
              type="submit" 
              className="bg-[#E8660A] hover:bg-[#D45D09] text-white px-8 rounded-xl h-11" 
              disabled={loading}
            >
              {loading ? 'Adjusting...' : 'Update Stock'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
