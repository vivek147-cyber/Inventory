'use client'

import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import Link from 'next/link'
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Edit, Trash2, Package } from "lucide-react"
import { useAppStore } from '@/stores/useAppStore'
import QuickStockAdjust from '@/components/product/QuickStockAdjust'
import EditProductModal from '@/components/modals/EditProductModal'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu"
import { deleteProduct } from '@/app/actions/products'
import { toast } from 'sonner'
import { cn } from "@/lib/utils"
import { Product } from "@/types/inventory"

interface InventoryTableProps {
  products: Product[]
}

export default function InventoryTable({ products }: InventoryTableProps) {
  const { 
    openRecordSaleModal, 
    openAdjustStockModal, 
    openEditProductModal,
    openAddDeliveryModal
  } = useAppStore()

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      try {
        await deleteProduct(id)
        toast.success(`${name} deleted`)
      } catch (err: any) {
        toast.error(err.message)
      }
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E2DDD8] overflow-x-auto shadow-sm">
      <Table>
        <TableHeader className="bg-[#F7F5F2]">
          <TableRow className="hover:bg-transparent border-[#E2DDD8]">
            <TableHead className="font-semibold text-[#1A1714] py-4">Product</TableHead>
            <TableHead className="font-semibold text-[#1A1714] py-4">Stock</TableHead>
            <TableHead className="font-semibold text-[#1A1714] py-4">Status</TableHead>
            <TableHead className="font-semibold text-[#1A1714] py-4">Last Price</TableHead>
            <TableHead className="text-right font-semibold text-[#1A1714] py-4 pr-6">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-48 text-center text-[#9B9590]">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-4xl">🔎</span>
                  <p className="text-lg font-medium">No products found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            products.map((product) => {
              const isOut = product.currentStock <= 0
              const isLow = product.currentStock <= product.lowStockAt && !isOut
              
              const statusBadge = isOut ? (
                <Badge className="bg-red-50 text-red-600 border-red-100 hover:bg-red-50 rounded-lg px-2 py-0.5">Out of Stock</Badge>
              ) : isLow ? (
                <Badge className="bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-50 rounded-lg px-2 py-0.5">Low Stock</Badge>
              ) : (
                <Badge className="bg-green-50 text-green-600 border-green-100 hover:bg-green-50 rounded-lg px-2 py-0.5">Good Stock</Badge>
              )

              return (
                <TableRow key={product.id} className="hover:bg-[#FDF0E8]/40 transition-colors border-[#F0EDEA]">
                  <TableCell className="font-medium py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 flex items-center justify-center text-2xl bg-[#F7F5F2] rounded-xl border border-[#E2DDD8]">
                        {product.emoji}
                      </div>
                      <div>
                        <Link href={`/product/${product.id}`} className="hover:underline decoration-[#E8660A] underline-offset-4">
                          <p className="text-[#1A1714] font-bold text-sm">{product.name}</p>
                        </Link>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#9B9590]">{product.category}</p>
                      </div>

                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <QuickStockAdjust 
                      productId={product.id}
                      currentStock={product.currentStock}
                      unit={product.unit}
                    />
                  </TableCell>
                  <TableCell className="py-4">
                    {statusBadge}
                  </TableCell>
                  <TableCell className="py-4">
                    <span className="text-sm font-medium text-[#1A1714]">
                      {product.lastPricePaid ? `₹${product.lastPricePaid}` : '--'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right py-4 pr-6">
                    <div className="flex justify-end items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => openRecordSaleModal(product.id)}
                        className="h-8 border-[#E2DDD8] text-[#E8660A] hover:bg-[#E8660A] hover:text-white rounded-lg px-3 transition-all"
                      >
                        Sell
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => openAdjustStockModal(product.id)}
                        className="h-8 text-[#6B6560] hover:bg-[#F7F5F2] rounded-lg px-3"
                      >
                        Adjust
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={(props) => (
                            <button 
                              {...props} 
                              className="h-8 w-8 flex items-center justify-center text-[#9B9590] rounded-lg hover:bg-[#F7F5F2] outline-none"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          )}
                        />
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem onClick={() => openEditProductModal(product.id)} className="gap-2">
                            <Edit className="h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openAddDeliveryModal(product.id)} className="gap-2">
                            <Package className="h-4 w-4" /> Log Delivery
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDelete(product.id, product.name)}
                            className="text-red-600 focus:text-red-700 gap-2"
                          >
                            <Trash2 className="h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
      
      <EditProductModal products={products} />
    </div>
  )
}

