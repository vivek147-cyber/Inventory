'use client'

import { useState, useRef, useEffect } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { logDelivery } from '@/app/actions/deliveries'
import { uploadBillImage } from '@/lib/supabase/storage'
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
import { Plus, Trash2, Camera, X } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from 'sonner'

interface ProductShort {
  id: string
  name: string
}

export default function AddDeliveryModal({ products }: { products: ProductShort[] }) {
  const { isAddDeliveryModalOpen, closeAddDeliveryModal, selectedProductId } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState([{ productId: '', quantity: 1, unitPrice: 0 }])
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isAddDeliveryModalOpen) {
      if (selectedProductId) {
        setItems([{ productId: selectedProductId, quantity: 1, unitPrice: 0 }])
      } else {
        setItems([{ productId: '', quantity: 1, unitPrice: 0 }])
      }
      setSelectedFile(null)
    }
  }, [isAddDeliveryModalOpen, selectedProductId])

  const addItemRow = () => {
    setItems([...items, { productId: '', quantity: 1, unitPrice: 0 }])
  }

  const removeItemRow = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index))
    }
  }

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }
    setItems(newItems)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const form = e.currentTarget as HTMLFormElement
    const formData = new FormData(form)
    const supplierName = formData.get('supplierName') as string
    const billRef = formData.get('billRef') as string

    try {
      let billImageUrl = undefined
      if (selectedFile) {
        billImageUrl = await uploadBillImage(selectedFile)
      }

      await logDelivery({
        supplierName,
        deliveryDate: new Date(),
        billRef,
        billImageUrl,
        items: items.filter(i => i.productId !== ''),
      })
      
      toast.success('Delivery logged successfully')
      closeAddDeliveryModal()
      setItems([{ productId: '', quantity: 1, unitPrice: 0 }])
      setSelectedFile(null)
      form.reset()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isAddDeliveryModalOpen} onOpenChange={closeAddDeliveryModal}>
      <DialogContent className="sm:max-w-[700px] max-h-[95vh] overflow-y-auto p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-bold text-[#E8660A]">Log Stock Delivery</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="supplierName" className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Supplier Name</Label>
                <Input id="supplierName" name="supplierName" placeholder="e.g. Aggarwal Traders" className="h-11 rounded-xl bg-[#F7F5F2] border-[#E2DDD8]" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="billRef" className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Bill Reference (Optional)</Label>
                <Input id="billRef" name="billRef" placeholder="e.g. INV-2024-001" className="h-11 rounded-xl bg-[#F7F5F2] border-[#E2DDD8]" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Bill Photo (Optional)</Label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group relative flex flex-col items-center justify-center h-[104px] border-2 border-dashed border-[#E2DDD8] rounded-2xl bg-[#F7F5F2] hover:bg-[#FDF0E8]/50 hover:border-[#E8660A] transition-all cursor-pointer overflow-hidden"
              >
                {selectedFile ? (
                  <div className="flex flex-col items-center text-center p-2">
                    <p className="text-xs font-medium text-[#E8660A] truncate max-w-[200px]">{selectedFile.name}</p>
                    <button 
                      type="button" 
                      onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                      className="mt-1 text-[10px] text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <>
                    <Camera className="h-6 w-6 text-[#9B9590] group-hover:text-[#E8660A] transition-colors" />
                    <p className="mt-2 text-[10px] text-[#9B9590]">Click to upload or take photo</p>
                  </>
                )}
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <div className="flex justify-between items-center">
              <Label className="text-sm font-semibold uppercase tracking-wider text-[#6B6560]">Products Received</Label>
              <Button type="button" variant="outline" size="sm" onClick={addItemRow} className="h-9 border-[#E2DDD8] text-[#E8660A] hover:bg-[#FDF0E8] rounded-xl px-4">
                <Plus className="h-4 w-4 mr-1" /> Add Row
              </Button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="flex gap-3 items-end p-4 rounded-xl bg-[#F7F5F2] border border-[#E2DDD8] group relative">
                  <div className="flex-1 space-y-1">
                    <Label className="text-[10px] font-bold uppercase text-[#9B9590]">Product</Label>
                    <Select 
                      value={item.productId}
                      onValueChange={(val) => updateItem(index, 'productId', val)}
                    >
                      <SelectTrigger className="w-full h-10 bg-white border-[#E2DDD8] rounded-lg">
                        <SelectValue placeholder="Select Product...">
                          {products.find(p => p.id === item.productId)?.name}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {products.map(p => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-20 md:w-24 space-y-1">
                    <Label className="text-[10px] font-bold uppercase text-[#9B9590]">Qty</Label>
                    <Input 
                      type="number" 
                      value={isNaN(item.quantity) ? '' : item.quantity} 
                      className="h-10 bg-white border-[#E2DDD8] rounded-lg"
                      onChange={(e) => updateItem(index, 'quantity', e.target.value === '' ? NaN : parseFloat(e.target.value))} 
                      required 
                    />
                  </div>
                  <div className="w-24 md:w-28 space-y-1">
                    <Label className="text-[10px] font-bold uppercase text-[#9B9590]">Price/Unit</Label>
                    <Input 
                      type="number" 
                      value={isNaN(item.unitPrice) ? '' : item.unitPrice} 
                      className="h-10 bg-white border-[#E2DDD8] rounded-lg"
                      onChange={(e) => updateItem(index, 'unitPrice', e.target.value === '' ? NaN : parseFloat(e.target.value))} 
                      required 
                    />
                  </div>
                  {items.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon" 
                      className="h-10 w-10 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                      onClick={() => removeItemRow(index)}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <DialogFooter className="bg-[#F7F5F2] -mx-6 -mb-6 p-6 mt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E2DDD8]">
            <div className="flex flex-col items-center sm:items-start">
              <span className="text-[10px] font-bold uppercase text-[#9B9590]">Total Amount</span>
              <span className="text-2xl font-bold text-[#E8660A] font-mono">
                ₹{items.reduce((acc, i) => acc + (i.quantity * i.unitPrice), 0).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <Button type="button" variant="ghost" onClick={closeAddDeliveryModal} className="flex-1 sm:flex-none h-11 rounded-xl">Cancel</Button>
              <Button type="submit" className="flex-1 sm:flex-none bg-[#E8660A] hover:bg-[#D45D09] text-white px-8 h-11 rounded-xl" disabled={loading}>
                {loading ? 'Logging...' : 'Confirm Delivery'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

