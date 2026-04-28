// src/components/modals/AddProductModal.tsx
'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { addProduct, getCategories, addCategory } from '@/app/actions/products'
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
import { Loader2, AlertCircle, Plus } from 'lucide-react'

const COMMON_EMOJIS = [
  "📦", "🍜", "🥤", "🧼", "🪥", "🫙", "🧺", "🛒", "🍪", "🌾", 
  "🫧", "🥛", "🧴", "🍫", "🛍️", "🧻", "🥚", "🧅", "🍵", "🫖", 
  "🥜", "🍬", "🧽", "🧯", "🪣", "🔦", "📌", "✏️", "🪙", "🍏"
]

export default function AddProductModal() {
  const { isAddProductModalOpen, closeAddProductModal } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<{ id: string, name: string }[]>([])
  const [selectedEmoji, setSelectedEmoji] = useState("📦")
  const [errors, setErrors] = useState<{ name?: string }>({})
  
  // Inline category creation state
  const [isCreatingCategory, setIsCreatingCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [categoryLoading, setCategoryLoading] = useState(false)

  useEffect(() => {
    if (isAddProductModalOpen) {
      loadCategories()
      setSelectedEmoji("📦") // Reset to default
      setIsCreatingCategory(false)
      setNewCategoryName('')
      setErrors({})
    }
  }, [isAddProductModalOpen])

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
      } else {
        toast.error(result.error || 'Failed to create category')
      }
    } catch (err: any) {
      toast.error('An unexpected error occurred')
    } finally {
      setCategoryLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    const formData = new FormData(e.currentTarget)
    const name = formData.get('name') as string
    
    if (!name.trim()) {
      setErrors({ name: 'Product name is required' })
      return
    }

    setLoading(true)
    setErrors({})

    const data = {
      name,
      categoryId: formData.get('categoryId') as string || undefined,
      emoji: selectedEmoji,
      unit: formData.get('unit') as string,
      initialStock: parseFloat(formData.get('initialStock') as string) || 0,
      lowStockAt: parseFloat(formData.get('lowStockAt') as string) || 10,
      defaultSupplier: formData.get('supplier') as string || undefined,
      notes: formData.get('notes') as string || undefined,
    }

    try {
      const result = await addProduct(data)
      if (result.success) {
        toast.success('Product added successfully')
        closeAddProductModal()
      } else {
        toast.error(result.error || 'Failed to add product')
      }
    } catch (err: any) {
      toast.error('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isAddProductModalOpen} onOpenChange={closeAddProductModal}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto p-0 border-none rounded-[1.5rem] shadow-2xl">
        <DialogHeader className="p-8 pb-4">
          <DialogTitle className="text-2xl font-black text-[#1A1714]">Add New Product</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="p-8 pt-0 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4 col-span-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9B9590] ml-1">Choose Icon</Label>
              <div className="grid grid-cols-6 sm:grid-cols-10 gap-2 p-4 rounded-[1.5rem] bg-[#F7F5F2] border-2 border-transparent transition-all">
                {COMMON_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setSelectedEmoji(emoji)}
                    className={cn(
                      "h-10 w-10 flex items-center justify-center text-xl rounded-xl transition-all",
                      selectedEmoji === emoji 
                        ? "bg-white shadow-md ring-2 ring-[#E8660A] scale-110" 
                        : "hover:bg-white/50"
                    )}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="productName" className="text-[10px] font-black uppercase tracking-widest text-[#9B9590] ml-1">Product Name</Label>
              <div className="relative">
                <Input 
                  id="productName" 
                  name="name" 
                  placeholder="e.g. Parle-G 100g" 
                  className={cn(
                    "h-12 rounded-xl bg-[#F7F5F2] border-2 border-transparent focus-visible:ring-0 focus-visible:border-[#E8660A] transition-all px-4",
                    errors.name && "border-red-500 bg-red-50/30 font-medium"
                  )}
                  onChange={() => errors.name && setErrors({})}
                />
                {errors.name && (
                  <div className="flex items-center gap-1.5 mt-2 text-red-500 text-[10px] font-bold ml-1 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.name}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2 col-span-2">
              <div className="flex items-center justify-between ml-1">
                <Label htmlFor="categorySelect" className="text-[10px] font-black uppercase tracking-widest text-[#9B9590]">Category</Label>
                <button 
                  type="button"
                  onClick={() => setIsCreatingCategory(!isCreatingCategory)}
                  className="text-[10px] font-black text-[#E8660A] hover:underline uppercase tracking-widest"
                >
                  {isCreatingCategory ? 'Cancel' : '+ New Category'}
                </button>
              </div>
              
              {isCreatingCategory ? (
                <div className="flex gap-2 animate-in fade-in slide-in-from-right-2 duration-300">
                  <Input 
                    placeholder="Enter category name..." 
                    className="h-12 rounded-xl bg-[#F7F5F2] border-2 border-transparent focus-visible:ring-0 focus-visible:border-[#E8660A] transition-all px-4 flex-1"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    autoFocus
                  />
                  <Button 
                    type="button"
                    onClick={handleCreateCategory}
                    disabled={categoryLoading || !newCategoryName.trim()}
                    className="h-12 bg-[#E8660A] hover:bg-[#D45D09] text-white px-5 rounded-xl font-bold transition-all"
                  >
                    {categoryLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  </Button>
                </div>
              ) : (
                <Select name="categoryId">
                  <SelectTrigger id="categorySelect" className="h-12 rounded-xl bg-[#F7F5F2] border-2 border-transparent focus:ring-0 focus:border-[#E8660A] transition-all px-4">
                    <SelectValue placeholder="Select Category (Optional)" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl">
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id} className="rounded-lg">{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="unitSelect" className="text-[10px] font-black uppercase tracking-widest text-[#9B9590] ml-1">Unit</Label>
              <Select name="unit" defaultValue="pcs">
                <SelectTrigger id="unitSelect" className="h-12 rounded-xl bg-[#F7F5F2] border-2 border-transparent focus:ring-0 focus:border-[#E8660A] transition-all px-4">
                  <SelectValue placeholder="Select Unit" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  <SelectItem value="pcs" className="rounded-lg">pcs</SelectItem>
                  <SelectItem value="kg" className="rounded-lg">kg</SelectItem>
                  <SelectItem value="ltr" className="rounded-lg">ltr</SelectItem>
                  <SelectItem value="pkt" className="rounded-lg">pkt</SelectItem>
                  <SelectItem value="box" className="rounded-lg">box</SelectItem>
                  <SelectItem value="btl" className="rounded-lg">btl</SelectItem>
                  <SelectItem value="jar" className="rounded-lg">jar</SelectItem>
                  <SelectItem value="bag" className="rounded-lg">bag</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="initialStockInput" className="text-[10px] font-black uppercase tracking-widest text-[#9B9590] ml-1">Opening Stock</Label>
              <Input 
                id="initialStockInput" 
                name="initialStock" 
                type="number" 
                defaultValue="0" 
                min="0" 
                step="0.1"
                className="h-12 rounded-xl bg-[#F7F5F2] border-2 border-transparent focus-visible:ring-0 focus-visible:border-[#E8660A] transition-all px-4 font-bold"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lowStockAtInput" className="text-[10px] font-black uppercase tracking-widest text-[#9B9590] ml-1">Low Stock Alert</Label>
              <Input 
                id="lowStockAtInput" 
                name="lowStockAt" 
                type="number" 
                defaultValue="10" 
                min="0" 
                step="0.1"
                className="h-12 rounded-xl bg-[#F7F5F2] border-2 border-transparent focus-visible:ring-0 focus-visible:border-[#E8660A] transition-all px-4 font-bold text-[#E8660A]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="supplierInput" className="text-[10px] font-black uppercase tracking-widest text-[#9B9590] ml-1">Default Supplier</Label>
              <Input 
                id="supplierInput" 
                name="supplier" 
                placeholder="e.g. Aggarwal Traders" 
                className="h-12 rounded-xl bg-[#F7F5F2] border-2 border-transparent focus-visible:ring-0 focus-visible:border-[#E8660A] transition-all px-4"
              />
            </div>
          </div>

          <DialogFooter className="pt-6 border-t border-[#F7F5F2] sm:justify-between items-center gap-4">
            <Button type="button" variant="ghost" onClick={closeAddProductModal} className="rounded-xl font-bold text-[#9B9590]">Cancel</Button>
            <Button 
              type="submit" 
              className="bg-[#E8660A] hover:bg-[#D45D09] text-white px-10 rounded-xl h-12 font-black shadow-lg shadow-[#E8660A]/20 transition-all active:scale-[0.98] min-w-[140px]" 
              disabled={loading}
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Product'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
