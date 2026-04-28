// src/components/product/ProductDetailHero.tsx
'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/stores/useAppStore'
import { ArrowLeft, Plus, TrendingUp, HandCoins } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function ProductDetailHero({ product }: { product: any }) {
  const router = useRouter()
  const { openAddDeliveryModal, openRecordSaleModal } = useAppStore()

  const isOut = product.currentStock <= 0
  const isLow = product.currentStock <= product.lowStockAt && !isOut

  const avgCost = product.deliveryItems.length > 0 
    ? product.deliveryItems.reduce((acc: number, item: any) => acc + item.unitPrice, 0) / product.deliveryItems.length
    : 0

  const totalReceived = product.deliveryItems.reduce((acc: number, item: any) => acc + item.quantity, 0)
  const totalSold = product.saleItems.reduce((acc: number, item: any) => acc + item.quantity, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => router.back()}
          className="text-[#6B6560] hover:bg-white rounded-xl h-10 px-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={() => openRecordSaleModal(product.id)}
            className="h-10 border-[#E2DDD8] text-[#1A1714] font-semibold rounded-xl px-5 bg-white shadow-sm"
          >
            <HandCoins className="h-4 w-4 mr-2 text-[#9B9590]" />
            Record sale
          </Button>
          <Button 
            onClick={() => openAddDeliveryModal(product.id)}
            className="h-10 bg-[#E8660A] hover:bg-[#D45D09] text-white font-bold rounded-xl px-5 shadow-sm"
          >
            + Add delivery
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-[#E2DDD8] shadow-sm p-8 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <div className="h-24 w-24 flex items-center justify-center text-4xl bg-[#FDF0E8] rounded-[28px] border border-[#F5C49A] shadow-inner shrink-0 leading-none">
            {product.emoji}
          </div>
          <div className="space-y-3">
            <div>
              <h1 className="text-3xl font-bold text-[#1A1714] tracking-tight">{product.name}</h1>
              <p className="text-[#6B6560] font-medium leading-none mt-1">
                {product.category?.name} • {product.defaultSupplier || 'Various Suppliers'}
              </p>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Badge className={cn(
                "rounded-full px-4 py-1.5 text-xs font-bold border-none shadow-none",
                isOut ? "bg-red-50 text-red-600" : isLow ? "bg-[#FDF0E8] text-[#E8660A]" : "bg-green-50 text-green-600"
              )}>
                {product.currentStock} {product.unit} {isOut ? 'Out of stock' : isLow ? 'Low stock' : 'In stock'}
              </Badge>
              <Badge className="bg-[#F7F5F2] text-[#6B6560] rounded-full px-4 py-1.5 text-xs font-bold border-none shadow-none">
                ₹{avgCost.toFixed(1)} avg cost/{product.unit}
              </Badge>
              <Badge className="bg-[#F7F5F2] text-[#6B6560] rounded-full px-4 py-1.5 text-xs font-bold border-none shadow-none">
                {totalReceived} total received
              </Badge>
              <Badge className="bg-[#F7F5F2] text-[#6B6560] rounded-full px-4 py-1.5 text-xs font-bold border-none shadow-none">
                {totalSold} sold
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button 
            variant="outline"
            onClick={() => openRecordSaleModal(product.id)}
            className="h-12 border-[#E2DDD8] text-[#1A1714] font-bold rounded-2xl px-6 bg-[#F7F5F2] hover:bg-[#E2DDD8] transition-colors"
          >
            <HandCoins className="h-5 w-5 mr-2 text-[#9B9590]" />
            Sold
          </Button>
          <Button 
            onClick={() => openAddDeliveryModal(product.id)}
            className="h-12 bg-[#E8660A] hover:bg-[#D45D09] text-white font-bold rounded-2xl px-6 shadow-md shadow-orange-200"
          >
            <Plus className="h-5 w-5 mr-1" /> Delivery
          </Button>
        </div>
      </div>
    </div>
  )
}

import { cn } from '@/lib/utils'
