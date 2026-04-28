"use client"
import { useState, useEffect } from 'react'
import { Search, Plus, ListFilter, ReceiptText, Package, ChevronDown } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu"
import { useAppStore } from '@/stores/useAppStore'
import { getCategories } from '@/app/actions/products'

export default function InventoryToolbar() {
  const { 
    searchQuery, setSearchQuery,
    statusFilter, setStatusFilter,
    categoryFilter, setCategoryFilter,
    openAddProductModal,
    openAddDeliveryModal,
    openRecordSaleModal
  } = useAppStore()

  const [categories, setCategories] = useState<{ id: string, name: string }[]>([])
  const [inputValue, setInputValue] = useState(searchQuery)

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(inputValue)
    }, 300)
    return () => clearTimeout(timer)
  }, [inputValue, setSearchQuery])

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    const cats = await getCategories()
    setCategories(cats)
  }

  const currentCategoryName = categoryFilter 
    ? categories.find(c => c.id === categoryFilter)?.name || 'Filtered'
    : 'All Categories'

  return (
    <div className="flex flex-col md:flex-row gap-4 items-center justify-between py-4">
      <div className="flex flex-1 items-center gap-2 w-full md:w-auto">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B9590]" />
          <Input
            placeholder="Search products..."
            className="pl-10 h-11 bg-white border-[#E2DDD8] rounded-xl focus-visible:ring-[#E8660A]"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger>
            <div
              className={cn(
                "flex h-11 items-center gap-2 rounded-xl border border-[#E2DDD8] bg-white px-4 text-sm font-medium text-[#6B6560] transition-colors hover:bg-[#F7F5F2] cursor-pointer outline-none min-w-[140px]"
              )}
            >
              <ListFilter className="h-4 w-4" />
              <span className="truncate max-w-[100px]">{statusFilter === 'all' ? 'All Status' : statusFilter === 'low' ? 'Low Stock' : 'Out of Stock'}</span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[180px] rounded-xl bg-white">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-[#9B9590]">Stock Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setStatusFilter('all')} className={cn("rounded-lg", statusFilter === 'all' && "bg-[#FDF0E8] text-[#E8660A]")}>All Products</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter('low')} className={cn("rounded-lg text-amber-600", statusFilter === 'low' && "bg-amber-50")}>Low Stock</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter('out')} className={cn("rounded-lg text-red-600", statusFilter === 'out' && "bg-red-50")}>Out of Stock</DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger>
            <div
              className={cn(
                "flex h-11 items-center gap-2 rounded-xl border border-[#E2DDD8] bg-white px-4 text-sm font-medium text-[#6B6560] transition-colors hover:bg-[#F7F5F2] cursor-pointer outline-none min-w-[140px]"
              )}
            >
              <ChevronDown className="h-4 w-4 text-[#9B9590]" />
              <span className="truncate max-w-[100px]">{currentCategoryName}</span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[200px] max-h-[300px] overflow-y-auto rounded-xl bg-white">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-[#9B9590]">Categories</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setCategoryFilter(null)} className={cn("rounded-lg", !categoryFilter && "bg-[#FDF0E8] text-[#E8660A]")}>All Categories</DropdownMenuItem>
              {categories.map(cat => (
                <DropdownMenuItem 
                  key={cat.id} 
                  onClick={() => setCategoryFilter(cat.id)}
                  className={cn("rounded-lg", categoryFilter === cat.id && "bg-[#FDF0E8] text-[#E8660A]")}
                >
                  {cat.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto">
        <Button 
          variant="outline" 
          onClick={() => openRecordSaleModal()}
          className="h-11 flex-1 md:flex-none border-[#E2DDD8] text-[#E8660A] hover:bg-[#FDF0E8] rounded-xl px-5"
        >
          <ReceiptText className="mr-2 h-4 w-4" />
          Record Sale
        </Button>
        <Button 
          variant="outline" 
          onClick={() => openAddDeliveryModal()}
          className="h-11 flex-1 md:flex-none border-[#E2DDD8] text-[#2D7A4F] hover:bg-green-50 rounded-xl px-5"
        >
          <Package className="mr-2 h-4 w-4" />
          Log Delivery
        </Button>
        <Button 
          onClick={openAddProductModal}
          className="h-11 flex-1 md:flex-none bg-[#E8660A] hover:bg-[#D45D09] text-white shadow-sm rounded-xl px-6"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>
    </div>
  )
}



