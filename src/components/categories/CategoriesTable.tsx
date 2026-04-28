// src/components/categories/CategoriesTable.tsx
'use client'

import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Trash2, ChevronRight } from "lucide-react"
import { deleteCategory } from "@/app/actions/products"
import { toast } from "sonner"
import { useState } from "react"
import Link from "next/link"

interface Category {
  id: string
  name: string
  _count: {
    products: number
  }
}

interface CategoriesTableProps {
  categories: Category[]
}

export default function CategoriesTable({ categories }: CategoriesTableProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return
    
    setLoadingId(id)
    try {
      await deleteCategory(id)
      toast.success('Category deleted')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E2DDD8] overflow-hidden shadow-sm">
      <Table>
        <TableHeader className="bg-[#F7F5F2]">
          <TableRow className="hover:bg-transparent border-[#E2DDD8]">
            <TableHead className="font-semibold text-[#1A1714] py-4 pl-6">Category Name</TableHead>
            <TableHead className="font-semibold text-[#1A1714] py-4">Products</TableHead>
            <TableHead className="text-right font-semibold text-[#1A1714] py-4 pr-6">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="h-48 text-center text-[#9B9590]">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-4xl">📂</span>
                  <p className="text-lg font-medium">No categories found</p>
                  <p className="text-sm">Created items will appear here</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            categories.map((cat) => (
              <TableRow key={cat.id} className="hover:bg-[#FDF0E8]/40 transition-colors border-[#F0EDEA]">
                <TableCell className="font-medium py-4 pl-6">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 flex items-center justify-center text-xl bg-[#F7F5F2] rounded-xl border border-[#E2DDD8]">
                      🏷️
                    </div>
                    <span className="text-[#1A1714] font-bold text-sm">{cat.name}</span>
                  </div>
                </TableCell>
                <TableCell className="py-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-[#1A1714]">
                      {cat._count.products}
                    </span>
                    <span className="text-[10px] text-[#9B9590] font-medium uppercase">Active Products</span>
                  </div>
                </TableCell>
                <TableCell className="text-right py-4 pr-6">
                  <div className="flex justify-end items-center gap-2">
                    <Link href={`/inventory?cid=${cat.id}`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 border-[#E2DDD8] text-[#6B6560] hover:bg-[#F7F5F2] rounded-lg px-3"
                      >
                        View Products <ChevronRight className="ml-1 h-3 w-3" />
                      </Button>
                    </Link>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      disabled={loadingId === cat.id || cat._count.products > 0}
                      className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg disabled:opacity-30"
                      onClick={() => handleDelete(cat.id, cat.name)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
