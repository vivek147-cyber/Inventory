// src/components/product/ProductInsights.tsx
import { HandCoins, Zap, ShoppingCart } from 'lucide-react'

interface InsightProps {
  product: any
}

export default function ProductInsights({ product }: InsightProps) {
  const lastDelivery = product.deliveryItems?.[0]
  const totalSpent = product.deliveryItems?.reduce((acc: number, item: any) => acc + (item.quantity * item.unitPrice), 0) || 0
  
  // Calculate consumption rate (last 7 days)
  const lastWeek = new Date()
  lastWeek.setDate(lastWeek.getDate() - 7)
  const recentSales = product.saleItems?.filter((si: any) => new Date(si.sale.createdAt) >= lastWeek) || []
  const weeklyConsumption = recentSales.reduce((acc: number, item: any) => acc + item.quantity, 0)
  const dailyRate = weeklyConsumption / 7
  const stockLasts = dailyRate > 0 ? Math.round(product.currentStock / dailyRate) : '∞'

  return (
    <div className="bg-white rounded-[32px] border border-[#E2DDD8] shadow-sm p-8 space-y-8">
      <h3 className="text-xl font-black text-[#1A1714] tracking-tight">Insights</h3>
      
      <div className="space-y-6">
        <div className="flex gap-4">
          <div className="h-10 w-10 rounded-xl bg-[#F7F5F2] flex items-center justify-center shrink-0">
            <ShoppingCart className="h-5 w-5 text-[#9B9590]" />
          </div>
          <div>
            <p className="text-sm text-[#6B6560] leading-tight">
              Last restock from <span className="font-bold text-[#1A1714]">{lastDelivery?.delivery?.supplierName || 'N/A'}</span> at 
              <span className="font-bold text-[#1A1714]"> ₹{lastDelivery?.unitPrice || 0}/{product.unit}</span>
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="h-10 w-10 rounded-xl bg-[#FDF0E8] flex items-center justify-center shrink-0">
            <Zap className="h-5 w-5 text-[#E8660A]" />
          </div>
          <div>
            <p className="text-sm text-[#6B6560] leading-tight">
              At current rate, stock lasts <span className="font-bold text-[#1A1714]">{stockLasts} days</span>
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="h-10 w-10 rounded-xl bg-[#F7F5F2] flex items-center justify-center shrink-0">
            <HandCoins className="h-5 w-5 text-[#9B9590]" />
          </div>
          <div>
            <p className="text-sm text-[#6B6560] leading-tight">
              Total spent on this product: <span className="font-bold text-[#1A1714]">₹{totalSpent.toLocaleString('en-IN')}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
