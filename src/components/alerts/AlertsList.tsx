'use client'

import { useState } from 'react'
import { Bell, ShoppingCart, Info, Loader2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getPaginatedAlerts } from '@/app/actions/alerts'

interface Alert {
  id: string
  type: string
  message: string
  createdAt: Date
  product?: {
    name: string
  } | null
}

interface AlertsListProps {
  initialAlerts: Alert[]
  initialNextCursor: string | null
}

export default function AlertsList({ initialAlerts, initialNextCursor }: AlertsListProps) {
  const [items, setItems] = useState<Alert[]>(initialAlerts)
  const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor)
  const [loading, setLoading] = useState(false)

  const handleLoadMore = async () => {
    if (!nextCursor || loading) return
    setLoading(true)
    try {
      const result = await getPaginatedAlerts(nextCursor)
      setItems(prev => [...prev, ...result.items])
      setNextCursor(result.nextCursor)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center bg-white rounded-2xl border border-[#E2DDD8] text-[#9B9590]">
            <span className="text-4xl mb-2">🔕</span>
            <p className="font-medium">No alerts at the moment</p>
          </div>
        ) : (
          items.map((alert) => {
            const isCritical = alert.type === 'OUT_OF_STOCK'
            const isWarning = alert.type === 'LOW_STOCK'
            
            return (
              <div 
                key={alert.id} 
                className={cn(
                  "p-4 rounded-2xl border flex gap-4 transition-all hover:shadow-md",
                  isCritical ? "bg-red-50/50 border-red-100" : 
                  isWarning ? "bg-amber-50/50 border-amber-100" : 
                  "bg-white border-[#E2DDD8]"
                )}
              >
                <div className={cn(
                  "h-12 w-12 rounded-xl flex items-center justify-center shrink-0 border",
                  isCritical ? "bg-red-100 border-red-200 text-red-600" :
                  isWarning ? "bg-amber-100 border-amber-200 text-amber-600" :
                  "bg-[#F7F5F2] border-[#E2DDD8] text-[#E8660A]"
                )}>
                  {isCritical ? '⚠️' : isWarning ? '📉' : '📦'}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-[#1A1714] truncate">
                      {alert.product?.name || 'Inventory Update'}
                    </p>
                    <span className="text-[10px] font-medium text-[#9B9590] whitespace-nowrap">
                      {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-[#6B6560] leading-relaxed">
                    {alert.message}
                  </p>
                  <div className="flex gap-2 mt-2">
                    {isCritical && <Badge className="bg-red-600 text-white rounded-lg px-2">Action Required</Badge>}
                    {isWarning && <Badge className="bg-amber-500 text-white rounded-lg px-2">Low Stock</Badge>}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {nextCursor && (
        <div className="flex justify-center pt-2">
          <Button 
            onClick={handleLoadMore} 
            disabled={loading}
            variant="outline"
            className="rounded-xl border-[#E2DDD8] text-[#6B6560] hover:bg-[#FDF0E8] hover:text-[#E8660A] px-6"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Load More Alerts
          </Button>
        </div>
      )}
    </div>
  )
}
