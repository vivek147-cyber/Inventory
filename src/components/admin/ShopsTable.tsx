'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Loader2, Power, PowerOff, Info, User, Calendar, MapPin } from 'lucide-react'
import { getShops, toggleShopActive } from '@/app/actions/admin'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label'

interface Shop {
  id: string
  name: string
  plan: string
  isActive: boolean
  createdAt: Date
  suspendedAt: Date | null
  suspendedReason: string | null
  ownerName: string | null
  city: string | null
  profile: {
    email: string
  } | null
  _count: {
    products: number
  }
}

export default function ShopsTable({ initialShops, initialNextCursor }: { initialShops: any[], initialNextCursor: string | null }) {
  const [shops, setShops] = useState<Shop[]>(initialShops)
  const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  
  // Suspension Dialog State
  const [suspensionTarget, setSuspensionTarget] = useState<Shop | null>(null)
  const [reason, setReason] = useState('')

  const isInitialMount = useRef(true)

  const handleSearch = useCallback(async (query: string) => {
    setLoading(true)
    try {
      const { items, nextCursor: newCursor } = await getShops(undefined, query)
      setShops(items as any)
      setNextCursor(newCursor)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // BUG #7 & #8: Fix stale closure and double-fetch on mount
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }

    const timer = setTimeout(() => {
      handleSearch(search)
    }, 500)
    return () => clearTimeout(timer)
  }, [search, handleSearch])

  const loadMore = async () => {
    if (!nextCursor || loading) return
    setLoading(true)
    try {
      const { items, nextCursor: newCursor } = await getShops(nextCursor, search)
      setShops(prev => [...prev, ...items as any])
      setNextCursor(newCursor)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleActive = async () => {
    if (!suspensionTarget) return
    
    const shopId = suspensionTarget.id
    const newStatus = !suspensionTarget.isActive
    
    setActionLoading(shopId)
    try {
      await toggleShopActive(shopId, newStatus, reason)
      
      // BUG #10: Sync all relevant fields in client state
      setShops(prev => prev.map(s => 
        s.id === shopId 
          ? { 
              ...s, 
              isActive: newStatus, 
              suspendedAt: newStatus ? null : new Date(),
              suspendedReason: newStatus ? null : reason
            } 
          : s
      ))
      
      toast.success(`Shop ${newStatus ? 'activated' : 'suspended'} successfully`)
      setSuspensionTarget(null)
      setReason('')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B9590]" />
        <Input 
          placeholder="Search shops by name, email, or city..." 
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white border border-[#E2DDD8] rounded-xl overflow-hidden shadow-sm overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#FDF0E8]/50">
              <TableHead className="min-w-[200px]">Shop & Owner</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Inventory</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shops.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-[#9B9590]">
                  {loading ? <Loader2 className="h-6 w-6 animate-spin mx-auto" /> : 'No shops found'}
                </TableCell>
              </TableRow>
            ) : (
              shops.map((shop) => (
                <TableRow key={shop.id}>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-semibold text-[#1A1714]">{shop.name}</div>
                      <div className="flex items-center gap-1.5 text-xs text-[#6B6560]">
                        <User className="h-3 w-3" />
                        {shop.ownerName || 'Unknown Owner'}
                      </div>
                      <div className="text-[10px] text-[#9B9590]">{shop.profile?.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-xs text-[#6B6560]">
                      <MapPin className="h-3 w-3 text-[#9B9590]" />
                      {shop.city || 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <Badge className={shop.isActive 
                        ? "bg-green-100 text-green-700 hover:bg-green-100" 
                        : "bg-red-100 text-red-700 hover:bg-red-100"}
                      >
                        {shop.isActive ? 'Active' : 'Suspended'}
                      </Badge>
                      {!shop.isActive && shop.suspendedAt && (
                        <div className="text-[9px] text-red-500 font-medium flex items-center gap-1">
                          <Calendar className="h-2.5 w-2.5" />
                          {format(new Date(shop.suspendedAt), 'MMM dd')}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-xs font-semibold">{shop._count.products} Products</div>
                      <Badge variant="outline" className="text-[9px] uppercase tracking-tighter h-4 px-1">
                        {shop.plan}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {!shop.isActive && shop.suspendedReason && (
                         <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-[#9B9590]"
                          onClick={() => toast.info(`Reason: ${shop.suspendedReason}`)}
                          title="View Suspension Reason"
                        >
                          <Info className="h-4 w-4" />
                        </Button>
                      )}
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className={cn(
                          "h-8 w-8",
                          shop.isActive ? "text-red-600 hover:text-red-700 hover:bg-red-50" : "text-green-600 hover:text-green-700 hover:bg-green-50"
                        )}
                        onClick={() => setSuspensionTarget(shop)}
                        disabled={actionLoading === shop.id}
                        title={shop.isActive ? "Suspend Shop" : "Activate Shop"}
                      >
                        {actionLoading === shop.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          shop.isActive ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {nextCursor && (
        <div className="flex justify-center pt-4">
          <Button variant="outline" onClick={loadMore} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Load More Shops
          </Button>
        </div>
      )}

      {/* Suspension/Activation Dialog */}
      <Dialog open={!!suspensionTarget} onOpenChange={(open) => !open && setSuspensionTarget(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {suspensionTarget?.isActive ? 'Suspend Shop' : 'Activate Shop'}
            </DialogTitle>
            <DialogDescription>
              {suspensionTarget?.isActive 
                ? `Are you sure you want to suspend "${suspensionTarget?.name}"? They will lose access to all features immediately.`
                : `Ready to restore access for "${suspensionTarget?.name}"?`
              }
            </DialogDescription>
          </DialogHeader>
          {suspensionTarget?.isActive && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="reason">Suspension Reason (Optional)</Label>
                <Input
                  id="reason"
                  placeholder="e.g. Unpaid bills, Policy violation..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setSuspensionTarget(null)}>Cancel</Button>
            <Button 
              className={cn(
                suspensionTarget?.isActive ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"
              )}
              onClick={handleToggleActive}
              disabled={loading}
            >
              {suspensionTarget?.isActive ? 'Confirm Suspension' : 'Confirm Activation'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(' ')
}
