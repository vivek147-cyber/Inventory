// src/components/product/ProductHistory.tsx
'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { ArrowDown, ArrowUp, Search, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'

interface HistoryItem {
  id: string
  type: 'DELIVERY' | 'SALE' | 'ADJUSTMENT'
  date: Date
  quantity: number
  label: string
  subLabel?: string
  amount?: string // e.g. "₹336" or "-12"
}

export default function ProductHistory({ history, unit }: { history: HistoryItem[], unit: string }) {
  const [search, setSearch] = useState('')

  const filteredHistory = history.filter(item => 
    item.label.toLowerCase().includes(search.toLowerCase()) ||
    (item.subLabel && item.subLabel.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="bg-white rounded-[32px] border border-[#E2DDD8] shadow-sm overflow-hidden min-h-[500px]">
      <div className="p-8 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-[#1A1714]">Full history</h3>
          <p className="text-xs text-[#9B9590] mt-1">All deliveries & sales recorded</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B9590]" />
          <Input 
            placeholder="Search history..." 
            className="pl-10 h-10 bg-[#F7F5F2] border-[#E2DDD8] rounded-xl text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      
      <div className="divide-y divide-[#F0EDEA]">
        {filteredHistory.length === 0 ? (
          <div className="p-20 flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 bg-[#F7F5F2] rounded-full flex items-center justify-center mb-4">
              <Search className="h-6 w-6 text-[#9B9590]" />
            </div>
            <p className="text-[#6B6560] font-medium">No records found matching "{search}"</p>
            <button onClick={() => setSearch('')} className="text-[#E8660A] text-sm font-bold mt-2 hover:underline">Clear search</button>
          </div>
        ) : (
          filteredHistory.map((item) => (
            <div key={`${item.id}-${item.date.getTime()}`} className="p-6 hover:bg-[#FDF0E8]/30 transition-colors flex items-center justify-between group">
              <div className="flex items-center gap-5">
                <div className={cn(
                  "h-12 w-12 rounded-full flex items-center justify-center shrink-0 shadow-sm",
                  item.type === 'DELIVERY' ? "bg-green-100 text-green-600" :
                  item.type === 'SALE' ? "bg-orange-100 text-orange-600" :
                  "bg-blue-100 text-blue-600"
                )}>
                  {item.type === 'DELIVERY' ? <ArrowDown className="h-5 w-5" /> :
                   item.type === 'SALE' ? <ArrowUp className="h-5 w-5" /> :
                   <Info className="h-5 w-5" />}
                </div>
                
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-[#1A1714]">
                      {item.quantity > 0 ? `+${item.quantity}` : item.quantity} {unit} {item.type === 'DELIVERY' ? 'received' : 'sold'}
                    </p>
                  </div>
                  <p className="text-sm text-[#6B6560] font-medium">
                    {item.label}{item.subLabel ? ` • ${item.subLabel}` : ''}
                  </p>
                  <p className="text-[11px] text-[#9B9590] font-bold uppercase tracking-wider mt-1">
                    {format(new Date(item.date), 'MMM d, yyyy • h:mm a')}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className={cn(
                  "text-lg font-black tracking-tight",
                  item.type === 'DELIVERY' ? "text-green-600" : "text-[#1A1714]"
                )}>
                  {item.amount || (item.quantity > 0 ? `+${item.quantity}` : item.quantity)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
