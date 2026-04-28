// src/components/modals/AddCategoryModal.tsx
'use client'

import { useState } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { addCategory } from '@/app/actions/products'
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
import { toast } from 'sonner'

export default function AddCategoryModal() {
  const { isAddCategoryModalOpen, closeAddCategoryModal } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    
    setLoading(true)

    try {
      await addCategory({ name })
      toast.success('Category added successfully')
      setName('')
      closeAddCategoryModal()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isAddCategoryModalOpen} onOpenChange={closeAddCategoryModal}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-[#E8660A]">Add Category</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="categoryName" className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Category Name</Label>
            <Input 
              id="categoryName"
              placeholder="e.g. Beverages, Snacks..."
              className="h-11 bg-[#F7F5F2] border-[#E2DDD8] rounded-xl"
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
            />
          </div>

          <DialogFooter className="pt-4 border-t border-[#E2DDD8]">
            <Button type="button" variant="ghost" onClick={closeAddCategoryModal} className="rounded-xl">Cancel</Button>
            <Button 
              type="submit" 
              className="bg-[#E8660A] hover:bg-[#D45D09] text-white px-8 rounded-xl h-11" 
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Create Category'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
