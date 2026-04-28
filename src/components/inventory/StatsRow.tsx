// src/components/inventory/StatsRow.tsx
import { Card, CardContent } from '@/components/ui/card'
import { Package, AlertTriangle, XCircle, TrendingUp } from 'lucide-react'

interface StatsRowProps {
  stats: {
    totalProducts: number
    lowStock: number
    outOfStock: number
    monthlySpend: number
  }
}

export default function StatsRow({ stats }: StatsRowProps) {
  const items = [
    { label: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Low Stock', value: stats.lowStock, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Out of Stock', value: stats.outOfStock, icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'This Month Spend', value: stats.monthlySpend.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }), icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <Card key={item.label} className="border-none shadow-sm">
            <CardContent className="p-4 flex items-center gap-4">
              <div className={`p-3 rounded-xl ${item.bg} ${item.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#9B9590] uppercase tracking-wider">{item.label}</p>
                <p className="text-xl font-bold text-[#1A1714] mt-0.5 font-mono">{item.value}</p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
