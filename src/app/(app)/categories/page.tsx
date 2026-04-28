// src/app/(app)/categories/page.tsx
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CategoriesTable from '@/components/categories/CategoriesTable'
import { Button } from '@/components/ui/button'
import { Plus, Tags } from 'lucide-react'
import CategoryToolbar from '@/components/categories/CategoryToolbar'

export default async function CategoriesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id }
  })
  if (!shop) redirect('/onboarding')

  const categories = await prisma.category.findMany({
    where: { shopId: shop.id },
    include: {
      _count: {
        select: { products: { where: { isActive: true } } }
      }
    },
    orderBy: { name: 'asc' }
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1714]">Product Categories</h1>
          <p className="text-[#6B6560]">Manage groups for your inventory items</p>
        </div>
        <div className="p-3 bg-white rounded-2xl border border-[#E2DDD8] shadow-sm hidden md:block">
          <Tags className="h-6 w-6 text-[#E8660A]" />
        </div>
      </div>

      <CategoryToolbar />
      <CategoriesTable categories={categories} />
    </div>
  )
}
