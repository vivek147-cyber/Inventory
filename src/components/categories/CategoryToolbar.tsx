// src/components/categories/CategoryToolbar.tsx
'use client'

import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/stores/useAppStore'

export default function CategoryToolbar() {
  const openAddCategoryModal = useAppStore((state) => state.openAddCategoryModal)

  return (
    <div className="flex justify-end items-center py-2">
      <Button 
        onClick={openAddCategoryModal}
        className="h-11 bg-[#E8660A] hover:bg-[#D45D09] text-white shadow-sm rounded-xl px-6"
      >
        <Plus className="mr-2 h-4 w-4" />
        Add Category
      </Button>
    </div>
  )
}
