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
import { ImageIcon, Calendar, Loader2 } from "lucide-react"
import { format } from "date-fns"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { getPaginatedDeliveries } from "@/app/actions/deliveries"

interface DeliveryItem {
  id: string
  productId: string
  quantity: number
  unitPrice: number
  totalPrice: number
  product: {
    name: string
    unit: string
  }
}

interface Delivery {
  id: string
  supplierName: string
  deliveryDate: Date
  billRef: string | null
  billImageUrl: string | null
  totalAmount: number
  items: DeliveryItem[]
}

interface BillsTableProps {
  initialDeliveries: Delivery[]
  initialNextCursor: string | null
}

export default function BillsTable({ initialDeliveries, initialNextCursor }: BillsTableProps) {
  const [items, setItems] = useState<Delivery[]>(initialDeliveries)
  const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor)
  const [loading, setLoading] = useState(false)

  const handleLoadMore = async () => {
    if (!nextCursor || loading) return
    setLoading(true)
    try {
      const result = await getPaginatedDeliveries(nextCursor)
      setItems(prev => [...prev, ...result.items])
      setNextCursor(result.nextCursor)
    } catch (err: any) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#E2DDD8] overflow-x-auto shadow-sm">
        <Table>
          <TableHeader className="bg-[#F7F5F2]">
            <TableRow className="hover:bg-transparent border-[#E2DDD8]">
              <TableHead className="font-semibold text-[#1A1714] py-4 pl-6">Supplier & Ref</TableHead>
              <TableHead className="font-semibold text-[#1A1714] py-4">Date</TableHead>
              <TableHead className="font-semibold text-[#1A1714] py-4">Items</TableHead>
              <TableHead className="font-semibold text-[#1A1714] py-4">Amount</TableHead>
              <TableHead className="text-right font-semibold text-[#1A1714] py-4 pr-6">Proof</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-48 text-center text-[#9B9590]">
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-4xl">🧾</span>
                    <p className="text-lg font-medium">No deliveries logged</p>
                    <p className="text-sm">Logged stock entries will appear here</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              items.map((delivery) => (
                <TableRow key={delivery.id} className="hover:bg-[#FDF0E8]/40 transition-colors border-[#F0EDEA] group">
                  <TableCell className="font-medium py-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 flex items-center justify-center text-xl bg-[#F7F5F2] rounded-xl border border-[#E2DDD8]">
                        🚚
                      </div>
                      <div>
                        <p className="text-[#1A1714] font-bold text-sm">{delivery.supplierName}</p>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#9B9590]">{delivery.billRef || 'No Reference'}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex items-center gap-1.5 text-sm text-[#6B6560]">
                      <Calendar className="h-3.5 w-3.5 text-[#9B9590]" />
                      {format(new Date(delivery.deliveryDate), 'MMM dd, yyyy')}
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <Dialog>
                      <DialogTrigger>
                        <Button variant="link" className="p-0 h-auto text-xs font-bold text-[#E8660A] hover:no-underline">
                          {delivery.items.length} Product(s)
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md rounded-2xl">
                        <DialogHeader>
                          <DialogTitle>Delivery Items - {delivery.supplierName}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-3 mt-4">
                          {delivery.items.map((item) => (
                            <div key={item.id} className="flex justify-between items-center p-3 rounded-xl bg-[#F7F5F2] border border-[#E2DDD8]">
                              <div>
                                <p className="font-bold text-sm text-[#1A1714]">{item.product.name}</p>
                                <p className="text-xs text-[#9B9590]">{item.quantity} {item.product.unit} @ ₹{item.unitPrice}</p>
                              </div>
                              <p className="font-bold text-[#1A1714]">₹{item.totalPrice}</p>
                            </div>
                          ))}
                          <div className="pt-3 border-t border-[#E2DDD8] flex justify-between font-bold">
                            <span>Total</span>
                            <span className="text-[#E8660A]">₹{delivery.totalAmount}</span>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                  <TableCell className="py-4">
                    <span className="text-sm font-bold text-[#1A1714]">
                      ₹{delivery.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </TableCell>
                  <TableCell className="text-right py-4 pr-6">
                    {delivery.billImageUrl ? (
                      <Dialog>
                        <DialogTrigger>
                          <Button variant="outline" size="sm" className="h-8 border-[#E2DDD8] text-[#E8660A] rounded-lg">
                            <ImageIcon className="h-3.5 w-3.5 mr-1" /> View
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl p-0 overflow-hidden rounded-2xl">
                          <img 
                            src={delivery.billImageUrl} 
                            alt={`Bill from ${delivery.supplierName}`}
                            className="w-full h-auto object-contain max-h-[80vh]"
                          />
                        </DialogContent>
                      </Dialog>
                    ) : (
                      <span className="text-[10px] font-bold uppercase text-[#9B9590]">No Photo</span>
                    )}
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
            className="rounded-xl border-[#E2DDD8] text-[#6B6560] hover:bg-[#FDF0E8] hover:text-[#E8660A] px-6"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Load More Bills
          </Button>
        </div>
      )}
    </div>
  )
}
