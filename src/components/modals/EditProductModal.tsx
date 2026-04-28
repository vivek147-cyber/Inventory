// src/components/modals/EditProductModal.tsx
'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { updateProduct, getCategories, addCategory } from '@/app/actions/products'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const COMMON_EMOJIS = [
  "📦", "🍜", "🥤", "🧼", "🪥", "🫙", "🧺", "🛒", "🍪", "🌾", 
  "🫧", "🥛", "🧴", "🍫", "🛍️", "🧻", "🥚", "🧅", "🍵", "🫖", 
  "🥜", "🍬", "🧽", "🧯", "🪣", "🔦", "📌", "✏️", "🪙", "🍏"
]

interface EditProductModalProps {
  products: any[] // We extract the one needed
}

export default function EditProductModal({ products }: EditProductModalProps) {
  const { isEditProductModalOpen, closeEditProductModal, selectedProductId, updateProductDetails } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<{ id: string, name: string }[]>([])
  const [selectedEmoji, setSelectedEmoji] = useState("📦")
  
  // Inline category creation state
  const [isCreatingCategory, setIsCreatingCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [categoryLoading, setCategoryLoading] = useState(false)

  const product = products.find(p => p.id === selectedProductId)

  useEffect(() => {
    if (isEditProductModalOpen) {
      loadCategories()
      if (product) {
        setSelectedEmoji(product.emoji || "📦")
      }
      setIsCreatingCategory(false)
      setNewCategoryName('')
    }
  }, [isEditProductModalOpen, product])

  const loadCategories = async () => {
    const cats = await getCategories()
    setCategories(cats)
  }

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return
    setCategoryLoading(true)
    try {
      const result = await addCategory({ name: newCategoryName })
      if (result.success) {
        toast.success('Category created')
        await loadCategories()
        setNewCategoryName('')
        setIsCreatingCategory(false)
      }
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setCategoryLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedProductId) return
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get('name') as string,
      categoryId: formData.get('categoryId') as string || undefined,
      emoji: selectedEmoji,
      unit: formData.get('unit') as string,
      lowStockAt: parseFloat(formData.get('lowStockAt') as string) || 10,
      defaultSupplier: formData.get('supplier') as string || undefined,
      notes: formData.get('notes') as string || undefined,
    }

    try {
      await updateProduct(selectedProductId, data)
      
      // Optimistic Store Update
      updateProductDetails(selectedProductId, {
        ...data,
        category: categories.find(c => c.id === data.categoryId)?.name || 'Uncategorized'
      })

      toast.success('Product updated successfully')
      closeEditProductModal()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!product) return null

  return (
    <Dialog open={isEditProductModalOpen} onOpenChange={closeEditProductModal}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto p-0 border-[#E2DDD8]">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-bold text-[#E8660A]">Edit Product</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2 col-span-2 text-center py-2">
              <Label className="text-sm font-semibold uppercase tracking-wider text-[#6B6560] block mb-2">Select Icon</Label>
              <div className="grid grid-cols-6 sm:grid-cols-10 gap-2 p-3 rounded-2xl bg-[#F7F5F2] border border-[#E2DDD8]">
                {COMMON_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setSelectedEmoji(emoji)}
                    className={cn(
                      "h-10 w-10 flex items-center justify-center text-xl rounded-xl transition-all",
                      selectedEmoji === emoji 
                        ? "bg-white shadow-sm ring-2 ring-[#E8660A]" 
                        : "hover:bg-white/50"
                    )}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="editProductName" className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Product Name</Label>
              <Input 
                id="editProductName" 
                name="name" 
                defaultValue={product.name}
                placeholder="e.g. Parle-G 100g" 
                className="h-11 rounded-xl bg-[#F7F5F2] border-[#E2DDD8]"
                required 
              />
            </div>

            <div className="space-y-2 col-span-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="editCategorySelect" className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Category</Label>
                <button 
                  type="button"
                  onClick={() => setIsCreatingCategory(!isCreatingCategory)}
                  className="text-[10px] font-bold text-[#E8660A] hover:underline"
                >
                  {isCreatingCategory ? '← Back to select' : '+ New Category'}
                </button>
              </div>
              
              {isCreatingCategory ? (
                <div className="flex gap-2">
                  <Input 
                    placeholder="Enter category name..." 
                    className="h-11 rounded-xl bg-[#F7F5F2] border-[#E2DDD8]"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    autoFocus
                  />
                  <Button 
                    type="button"
                    onClick={handleCreateCategory}
                    disabled={categoryLoading || !newCategoryName.trim()}
                    className="h-11 bg-[#E8660A] hover:bg-[#D45D09] text-white px-4 rounded-xl"
                  >
                    {categoryLoading ? '...' : 'Add'}
                  </Button>
                </div>
              ) : (
                <Select name="categoryId" defaultValue={product.categoryId}>
                  <SelectTrigger id="editCategorySelect" className="h-11 rounded-xl bg-[#F7F5F2] border-[#E2DDD8]">
                    <SelectValue placeholder="Select Category">
                      {categories.find(c => c.id === product.categoryId)?.name}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="editUnitSelect" className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Unit</Label>
              <Select name="unit" defaultValue={product.unit}>
                <SelectTrigger id="editUnitSelect" className="h-11 rounded-xl bg-[#F7F5F2] border-[#E2DDD8]">
                  <SelectValue placeholder="Select Unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pcs">pcs</SelectItem>
                  <SelectItem value="kg">kg</SelectItem>
                  <SelectItem value="ltr">ltr</SelectItem>
                  <SelectItem value="pkt">pkt</SelectItem>
                  <SelectItem value="box">box</SelectItem>
                  <SelectItem value="btl">btl</SelectItem>
                  <SelectItem value="jar">jar</SelectItem>
                  <SelectItem value="bag">bag</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editLowStockAtInput" className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Low Stock Alert</Label>
              <Input 
                id="editLowStockAtInput" 
                name="lowStockAt" 
                type="number" 
                defaultValue={product.lowStockAt} 
                min="0" 
                step="0.1"
                className="h-11 rounded-xl bg-[#F7F5F2] border-[#E2DDD8]"
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="editSupplierInput" className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Default Supplier</Label>
              <Input 
                id="editSupplierInput" 
                name="supplier" 
                defaultValue={product.defaultSupplier}
                placeholder="e.g. Aggarwal Traders" 
                className="h-11 rounded-xl bg-[#F7F5F2] border-[#E2DDD8]"
              />
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-[#E2DDD8]">
            <Button type="button" variant="ghost" onClick={closeEditProductModal} className="rounded-xl">Cancel</Button>
            <Button 
              type="submit" 
              className="bg-[#E8660A] hover:bg-[#D45D09] text-white px-8 rounded-xl h-11" 
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
