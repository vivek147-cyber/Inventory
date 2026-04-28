'use client'

import { useState } from "react"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { ImageIcon, Calendar, Loader2, ArrowUpRight } from "lucide-react"
import { format } from "date-fns"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { getPaginatedSales } from "@/app/actions/sales"

interface SaleItem {
  id: string
  productId: string
  quantity: number
  product: {
    name: string
    unit: string
    emoji: string
  }
}

interface Sale {
  id: string
  notes: string | null
  billImageUrl: string | null
  createdAt: Date
  items: SaleItem[]
}

interface SalesTableProps {
  initialSales: Sale[]
  initialNextCursor: string | null
}

export default function SalesTable({ initialSales, initialNextCursor }: SalesTableProps) {
  const [items, setItems] = useState<Sale[]>(initialSales)
  const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor)
  const [loading, setLoading] = useState(false)

  const handleLoadMore = async () => {
    if (!nextCursor || loading) return
    setLoading(true)
    try {
      const result = await getPaginatedSales(nextCursor)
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
      <div className="bg-white rounded-[24px] border border-[#E2DDD8] overflow-x-auto shadow-sm">
        <Table>
          <TableHeader className="bg-[#F7F5F2]">
            <TableRow className="hover:bg-transparent border-[#E2DDD8]">
              <TableHead className="font-semibold text-[#1A1714] py-4 pl-6">Sale Details</TableHead>
              <TableHead className="font-semibold text-[#1A1714] py-4">Time</TableHead>
              <TableHead className="font-semibold text-[#1A1714] py-4">Items Count</TableHead>
              <TableHead className="font-semibold text-[#1A1714] py-4">Total Items</TableHead>
              <TableHead className="text-right font-semibold text-[#1A1714] py-4 pr-6">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-48 text-center text-[#9B9590]">
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-4xl">💰</span>
                    <p className="text-lg font-medium">No sales recorded yet</p>
                    <p className="text-sm">Recorded sales will appear here</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              items.map((sale) => (
                <TableRow key={sale.id} className="hover:bg-[#FDF0E8]/40 transition-colors border-[#F0EDEA] group">
                  <TableCell className="font-medium py-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 flex items-center justify-center text-xl bg-orange-50 rounded-xl border border-orange-100 text-[#E8660A]">
                        <ArrowUpRight className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[#1A1714] font-bold text-sm">Sale session</p>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#9B9590] truncate max-w-[150px]">
                          {sale.notes || 'No notes provided'}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex items-center gap-1.5 text-sm text-[#6B6560]">
                      <Calendar className="h-3.5 w-3.5 text-[#9B9590]" />
                      {format(new Date(sale.createdAt), 'MMM dd, hh:mm a')}
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <span className="text-sm font-bold text-[#1A1714]">
                      {sale.items.length} Unique
                    </span>
                  </TableCell>
                  <TableCell className="py-4">
                    <span className="text-sm font-bold text-[#1A1714]">
                      {sale.items.reduce((acc, item) => acc + item.quantity, 0)} Units
                    </span>
                  </TableCell>
                  <TableCell className="text-right py-4 pr-6">
                    <Dialog>
                      <DialogTrigger>
                        <Button variant="outline" size="sm" className="h-8 border-[#E2DDD8] text-[#E8660A] rounded-lg px-4">
                          View
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md rounded-3xl p-6">
                        <DialogHeader>
                          <DialogTitle className="text-xl font-bold">Sale Details</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 mt-4">
                          <div className="p-4 rounded-2xl bg-[#F7F5F2] border border-[#E2DDD8] space-y-3">
                            <p className="text-xs font-bold text-[#9B9590] uppercase tracking-wider">Sale Summary</p>
                            <div className="divide-y divide-[#E2DDD8]">
                              {sale.items.map((item) => (
                                <div key={item.id} className="flex justify-between items-center py-2 first:pt-0 last:pb-0">
                                  <div className="flex items-center gap-3">
                                    <span className="text-lg">{item.product.emoji}</span>
                                    <div>
                                      <p className="font-bold text-sm text-[#1A1714]">{item.product.name}</p>
                                      <p className="text-xs text-[#9B9590]">{item.quantity} {item.product.unit}</p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          {sale.notes && (
                            <div className="p-4 rounded-2xl border border-[#E2DDD8]">
                              <p className="text-xs font-bold text-[#9B9590] uppercase tracking-wider mb-2">Notes</p>
                              <p className="text-sm text-[#6B6560] leading-relaxed italic">"{sale.notes}"</p>
                            </div>
                          )}

                          {sale.billImageUrl && (
                            <div className="space-y-2">
                              <p className="text-xs font-bold text-[#9B9590] uppercase tracking-wider">Proof Image</p>
                              <img src={sale.billImageUrl} className="w-full rounded-2xl border border-[#E2DDD8] aspect-video object-cover" />
                            </div>
                          )}

                          <div className="text-xs text-center text-[#9B9590] pt-2">
                            Transaction ID: {sale.id}
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {nextCursor && (
        <div className="flex justify-center pt-2">
          <Button 
            onClick={handleLoadMore} 
            disabled={loading}
            variant="outline"
            className="rounded-xl border-[#E2DDD8] text-[#6B6560] hover:bg-[#FDF0E8] hover:text-[#E8660A] px-8"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Load More Sales
          </Button>
        </div>
      )}
    </div>
  )
}
