// src/components/modals/RecordSaleModal.tsx
'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { recordSale } from '@/app/actions/sales'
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
import { Plus, Trash2, Camera, X, Loader2, AlertCircle, ShoppingCart } from 'lucide-react'
import { uploadBillImage } from '@/lib/supabase/storage'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface ProductShort {
  id: string
  name: string
  currentStock: number
  unit: string
}

interface SaleItem {
  productId: string
  quantity: number
  sellingPrice: number
}

export default function RecordSaleModal({ products }: { products: ProductShort[] }) {
  const { isRecordSaleModalOpen, closeRecordSaleModal, selectedProductId, updateProductStock } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<SaleItem[]>([{ productId: '', quantity: 1, sellingPrice: 0 }])
  const [notes, setNotes] = useState('')
  const [billImage, setBillImage] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})

  useEffect(() => {
    if (isRecordSaleModalOpen) {
      if (selectedProductId) {
        setItems([{ productId: selectedProductId, quantity: 1, sellingPrice: 0 }])
      } else {
        setItems([{ productId: '', quantity: 1, sellingPrice: 0 }])
      }
      setNotes('')
      setBillImage(null)
      setErrors({})
    }
  }, [isRecordSaleModalOpen, selectedProductId])

  const addItem = () => {
    setItems([...items, { productId: '', quantity: 1, sellingPrice: 0 }])
  }

  const removeItem = (index: number) => {
    if (items.length > 1) {
      const newItems = [...items]
      newItems.splice(index, 1)
      setItems(newItems)
    }
  }

  const updateItem = (index: number, field: keyof SaleItem, value: any) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }
    setItems(newItems)
    if (errors[`item-${index}`]) {
      const newErrors = { ...errors }
      delete newErrors[`item-${index}`]
      setErrors(newErrors)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const url = await uploadBillImage(file)
      setBillImage(url)
      toast.success('Bill photo uploaded')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const newErrors: { [key: string]: string } = {}
    const validItems = items.filter(item => {
      if (!item.productId) return false
      if (item.quantity <= 0) return false
      return true
    })

    if (validItems.length === 0) {
      toast.error('Please add at least one complete item')
      return
    }

    setLoading(true)
    setErrors({})

    try {
      const result = await recordSale({
        items: validItems,
        notes: notes,
        billImageUrl: billImage || undefined
      })

      if (result.success) {
        // Optimistic Store Update
        validItems.forEach(item => {
          const product = products.find(p => p.id === item.productId)
          if (product) {
            updateProductStock(item.productId, product.currentStock - item.quantity)
          }
        })

        toast.success('Sale recorded successfully')
        closeRecordSaleModal()
      } else {
        toast.error(result.error || 'Failed to record sale')
      }
    } catch (err: any) {
      toast.error('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isRecordSaleModalOpen} onOpenChange={closeRecordSaleModal}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] flex flex-col p-0 border-none rounded-[2rem] shadow-2xl overflow-hidden font-sans">
        <DialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#FDF0E8] flex items-center justify-center text-[#E8660A]">
              <ShoppingCart className="h-6 w-6" />
            </div>
            <DialogTitle className="text-2xl font-black text-[#1A1714]">Record Sale</DialogTitle>
          </div>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-8 space-y-8 pt-4">
            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#9B9590]">Sale Items</Label>
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm" 
                  onClick={addItem} 
                  className="h-8 gap-1.5 text-[#E8660A] font-black uppercase tracking-widest text-[10px] hover:bg-[#FDF0E8] rounded-lg"
                >
                  <Plus className="h-3.5 w-3.5 stroke-[3]" /> Add Product
                </Button>
              </div>

              <div className="space-y-4">
                {items.map((item, index) => {
                  const product = products.find(p => p.id === item.productId)
                  const stockWarning = product && item.quantity > product.currentStock

                  return (
                    <div key={index} className="p-5 rounded-[1.5rem] border-2 border-transparent bg-[#F7F5F2] hover:bg-white hover:border-[#E8660A]/20 transition-all duration-300 relative group">
                      {items.length > 1 && (
                        <button 
                          type="button" 
                          onClick={() => removeItem(index)}
                          className="absolute -top-2 -right-2 p-1.5 rounded-full bg-white text-[#9B9590] hover:text-red-500 shadow-md border-2 border-[#F7F5F2] hover:border-red-100 transition-all opacity-0 group-hover:opacity-100 z-10"
                        >
                          <X className="h-3.5 w-3.5 stroke-[3]" />
                        </button>
                      )}
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase tracking-wider text-[#9B9590] ml-1">Product</Label>
                          <Select 
                            value={item.productId}
                            onValueChange={(val) => updateItem(index, 'productId', val)}
                          >
                            <SelectTrigger className="h-12 bg-white border-2 border-transparent rounded-xl w-full shadow-sm focus:ring-0 focus:border-[#E8660A] transition-all px-4 font-bold text-[#1A1714]">
                              <SelectValue placeholder="Select...">
                                {product?.name || "Select..."}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-none shadow-2xl">
                              {products.map(p => (
                                <SelectItem key={p.id} value={p.id} className="rounded-lg">
                                  <div className="flex items-center justify-between w-full gap-2">
                                    <span>{p.name}</span>
                                    <span className={cn(
                                      "text-[10px] px-2 py-0.5 rounded-full font-black uppercase",
                                      p.currentStock <= 0 ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-600"
                                    )}>
                                      {p.currentStock} {p.unit}
                                    </span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase tracking-wider text-[#9B9590] ml-1">Quantity {product && `(${product.unit})`}</Label>
                          <div className="relative">
                            <Input 
                              type="number" 
                              className={cn(
                                "h-12 bg-white border-2 border-transparent rounded-xl shadow-sm focus-visible:ring-0 focus-visible:border-[#E8660A] transition-all px-4 font-black text-lg",
                                stockWarning && "border-orange-500 text-orange-600 animate-pulse"
                              )}
                              value={isNaN(item.quantity) ? '' : item.quantity} 
                              onChange={(e) => updateItem(index, 'quantity', e.target.value === '' ? NaN : parseFloat(e.target.value))} 
                              min="0.1"
                              step="0.1"
                              required 
                            />
                            {stockWarning && (
                              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-black text-orange-600 uppercase">
                                <AlertCircle className="h-3 w-3" /> Over Stock
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase tracking-wider text-[#9B9590] ml-1">Selling Price (per {product?.unit || 'unit'})</Label>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-[#1A1714]">₹</span>
                            <Input 
                              type="number" 
                              className="h-12 bg-white border-2 border-transparent rounded-xl shadow-sm focus-visible:ring-0 focus-visible:border-[#E8660A] transition-all pl-9 pr-4 font-black text-lg"
                              value={isNaN(item.sellingPrice) ? '' : item.sellingPrice} 
                              onChange={(e) => updateItem(index, 'sellingPrice', e.target.value === '' ? NaN : parseFloat(e.target.value))} 
                              min="0"
                              step="1"
                              placeholder="0"
                              required 
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#9B9590] ml-1">Bill Photo & Notes</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {billImage ? (
                  <div className="relative rounded-2xl overflow-hidden border-2 border-[#F7F5F2] aspect-video group">
                    <img src={billImage} alt="Bill" className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button 
                        type="button"
                        onClick={() => setBillImage(null)}
                        className="p-3 bg-white text-red-500 rounded-full shadow-xl active:scale-90 transition-all font-bold uppercase text-[10px] flex items-center gap-2"
                      >
                        <Trash2 className="h-4 w-4" /> Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <input 
                      type="file" 
                      id="bill-upload" 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleImageUpload}
                    />
                    <Label 
                      htmlFor="bill-upload" 
                      className={cn(
                        "flex flex-col items-center justify-center gap-2 aspect-video rounded-2xl border-2 border-dashed border-[#E2DDD8] bg-[#F7F5F2]/50 cursor-pointer hover:border-[#E8660A] hover:bg-white transition-all group",
                        uploading && "opacity-50 pointer-events-none"
                      )}
                    >
                      <div className="p-3 rounded-full bg-white text-[#E8660A] shadow-sm transform group-hover:scale-110 transition-transform duration-300">
                        {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Camera className="h-6 w-6" />}
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#9B9590]">
                        {uploading ? "Uploading..." : "Snap Bill Photo"}
                      </span>
                    </Label>
                  </div>
                )}

                <textarea 
                  className="p-4 rounded-2xl border-2 border-transparent bg-[#F7F5F2] text-sm focus:outline-none focus:border-[#E8660A] transition-all resize-none font-medium placeholder:text-[#9B9590]"
                  placeholder="Any extra notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="p-8 border-t border-[#F7F5F2] sm:justify-between items-center gap-4">
            <Button type="button" variant="ghost" onClick={closeRecordSaleModal} className="rounded-xl font-bold text-[#9B9590]">Cancel</Button>
            <Button 
              type="submit" 
              className="bg-[#E8660A] hover:bg-[#D45D09] text-white px-10 rounded-xl h-14 font-black shadow-xl shadow-[#E8660A]/20 transition-all active:scale-[0.98] min-w-[180px] text-lg" 
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Processing...</span>
                </div>
              ) : 'Confirm Sale'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
